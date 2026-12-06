const { ObjectId } = require('mongodb')
const { ClientError, respond, throttle } = require('./shared')

/**
 * Photos of the job (a leak, a roof, a room to paint): the client adds them on their page, the pros who
 * hold the request see them, so a price can be given without a visit. Kept in MongoDB, one document per
 * photo (`photos`), already reduced by the browser to a small JPEG; `requests.photoIds` lists them.
 * Nobody else reads them: the client by their secret link, a pro by a match of his own.
 */
const MAX_PHOTOS = 6
/** Base64 characters of one photo (about 360 kB of JPEG): the page reduces the picture until it fits. */
const MAX_CHARS = 480000

function idOf(value) {
  if (typeof value !== 'string' || !ObjectId.isValid(value)) throw new ClientError(400, 'invalid_id')
  return new ObjectId(value)
}

async function requestOf(db, input) {
  const token = typeof input.t === 'string' ? input.t.trim() : ''
  if (token.length < 20 || token.length > 100) throw new ClientError(400, 'invalid_link')
  const request = await db.collection('requests').findOne({ clientToken: token })
  if (!request) throw new ClientError(400, 'invalid_link')
  return request
}

const idsOf = (request) => (Array.isArray(request && request.photoIds) ? request.photoIds.map(String) : [])

/** POST /client/photo { t, data } — one JPEG, base64 without the `data:` prefix. */
async function add(db, input) {
  const request = await requestOf(db, input)
  const data = typeof input.data === 'string' ? input.data : ''
  // A JPEG and nothing else: its first bytes in base64, and only base64 characters.
  if (!data.startsWith('/9j/') || data.length > MAX_CHARS || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new ClientError(400, 'invalid_photo')
  if (idsOf(request).length >= MAX_PHOTOS) throw new ClientError(400, 'too_many_photos')
  await throttle(db, `photo:${request._id}`, 20)
  const { insertedId } = await db.collection('photos').insertOne({ requestId: request._id, data, at: new Date() })
  // Counted again in the update itself: two uploads at once never go past the limit.
  const kept = await db.collection('requests').updateOne({ _id: request._id, [`photoIds.${MAX_PHOTOS - 1}`]: { $exists: false } }, { $push: { photoIds: insertedId } })
  if (!kept.modifiedCount) {
    await db.collection('photos').deleteOne({ _id: insertedId })
    throw new ClientError(400, 'too_many_photos')
  }
  return respond(200, { ok: true, id: String(insertedId) })
}

/** POST /client/photo/remove { t, id } */
async function remove(db, input) {
  const request = await requestOf(db, input)
  const _id = idOf(input.id)
  await db.collection('requests').updateOne({ _id: request._id }, { $pull: { photoIds: _id } })
  await db.collection('photos').deleteOne({ _id, requestId: request._id })
  return respond(200, { ok: true })
}

async function read(db, requestId, id) {
  const photo = await db.collection('photos').findOne({ _id: idOf(id), requestId })
  if (!photo) throw new ClientError(404, 'not_found')
  return respond(200, { ok: true, data: photo.data })
}

/** GET /client/photo?t=&id= */
async function clientPhoto(db, input) {
  const request = await requestOf(db, input)
  return read(db, request._id, input.id)
}

/** GET /pros/photo?matchId=&id= — only for a request this pro holds. */
async function proPhoto(db, partner, input) {
  const match = await db.collection('matches').findOne({ _id: idOf(input.matchId), partnerId: partner._id, status: { $ne: 'released' } })
  if (!match) throw new ClientError(404, 'not_found')
  return read(db, match.requestId, input.id)
}

module.exports = { add, remove, clientPhoto, proPhoto, idsOf, MAX_PHOTOS }
