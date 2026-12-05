import { COMMISSION_BP, COMMISSION_DUE_DAYS, COUNTRIES, MAX_PROS_PER_REQUEST, PACKS, SECTORS, WELCOME_LEADS, euros, leadPriceFor, type CountryCode } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { STAGE_LABEL, date, sectorName, zoneLabel } from './lib'

interface Sheet {
  contact: { email: string; company: string; name: string; city: string; kind: string; stage: string; sectors: string[]; regions: string[]; country?: string; website: string }
  prospect: { audience: string; segment: string; status: string; lastSentAt: string | null } | null
  partner: { status: string; freeLeads: number; balanceCents: number; leadsReceived: number; paidCents: number; commissionDueCents: number } | null
  requests: { title: string; sector: string; region: string; status: string; matchedCount: number; createdAt: string }[]
  timeline: { at: string; type: string; title: string; detail: string }[]
}

const PACK_NAME: Record<string, string> = { graine: 'Graine', pousse: 'Pousse', arbre: 'Arbre' }
const SEGMENT: Record<string, string> = { syndic: 'syndic', entreprise: 'entreprise', prescripteur: 'prescripteur (architecte, certificateur…)' }

/** One or two lines of a long text, for the card. */
function short(text: string, max = 280): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

/**
 * « Avant d'appeler » : what Youssef needs in front of him to call this contact back — who it is, where it
 * stands, what they wrote, what to offer at which price, and the answers to the questions people ask.
 * Everything comes from the record and the catalogue (sectors.ts): nothing is made up.
 */
export function CallSheet({ data }: { data: Sheet }) {
  const c = data.contact
  const country = (COUNTRIES.find((x) => x.code === c.country)?.code ?? 'be') as CountryCode
  const countryName = COUNTRIES.find((x) => x.code === country)?.name.fr ?? ''
  const isPro = c.kind === 'pro'
  const isClient = c.kind === 'client' || c.kind === 'requester'
  const sectors = SECTORS.filter((s) => c.sectors.includes(s.slug))
  const priced = (sectors.length ? sectors : SECTORS).map((s) => ({ name: sectorName(s.slug), cents: leadPriceFor(s, country) }))
  const lastIn = data.timeline.find((e) => e.type === 'inbound' && e.detail.trim())
  const lastOut = data.timeline.find((e) => e.type === 'email')
  const lastCall = data.timeline.find((e) => e.type === 'call')
  const p = data.partner
  const commission = `${COMMISSION_BP / 100} %`

  // Where the conversation stands, in one sentence.
  let where = STAGE_LABEL[c.stage] ?? c.stage
  if (p) {
    if (p.status === 'pending' || p.status === 'invited') where = 'Inscrit, mais n’a pas encore activé son compte.'
    else if (p.leadsReceived === 0) where = `Pro actif, aucun contact reçu pour l’instant (${p.freeLeads} offert${p.freeLeads > 1 ? 's' : ''} encore).`
    else where = `Pro actif : ${p.leadsReceived} contact${p.leadsReceived > 1 ? 's' : ''} reçu${p.leadsReceived > 1 ? 's' : ''}, solde ${euros(p.balanceCents, 'fr')}${p.freeLeads ? ` + ${p.freeLeads} offert${p.freeLeads > 1 ? 's' : ''}` : ''}, ${euros(p.paidCents, 'fr')} encaissés.`
  } else if (data.prospect) {
    where = `${data.prospect.audience === 'client' ? 'Invité comme client' : 'Contacté comme pro'} par e-mail${data.prospect.lastSentAt ? ` (dernier envoi le ${date(data.prospect.lastSentAt)})` : ''} — ${STAGE_LABEL[c.stage] ?? c.stage}.`
  }

  // What to aim for at the end of the call.
  let goal = ''
  if (isPro && !p) goal = 'Qu’il crée son compte : un clic sur le lien de l’e-mail reçu, ou youseed.eu/pros. Numéro d’entreprise et téléphone ne sont demandés qu’au premier devis.'
  else if (isPro && p && (p.status === 'pending' || p.status === 'invited')) goal = 'Qu’il active son compte (lien reçu par e-mail) pour commencer à recevoir des demandes.'
  else if (isPro && p && p.freeLeads === 0 && p.balanceCents === 0) goal = `Qu’il recharge son solde (à partir de ${euros(PACKS[0].payCents, 'fr')}) pour continuer à recevoir des demandes.`
  else if (isPro) goal = 'Qu’il réponde vite aux demandes reçues et envoie ses devis depuis son espace pro.'
  else if (isClient) goal = 'Qu’il décrive son besoin sur youseed.eu/demande : jusqu’à 3 pros répondent avec un devis, gratuitement pour lui.'

  return (
    <details className={styles.callSheet} open>
      <summary>Avant d’appeler</summary>

      <h3>Qui c’est</h3>
      <p>
        <strong>{c.company || c.name || c.email}</strong>
        {c.company && c.name ? ` — ${c.name}` : ''}
        {' · '}
        {isPro ? 'professionnel' : data.prospect?.audience === 'client' ? `client potentiel (${SEGMENT[data.prospect.segment] ?? data.prospect.segment})` : isClient ? 'demandeur' : 'autre'}
        {c.sectors.length > 0 && ` · ${c.sectors.map(sectorName).join(', ')}`}
        {c.regions.length > 0 && ` · ${zoneLabel(c.regions)}`}
        {c.city && ` (${c.city})`}
        {countryName && ` · ${countryName}`}
      </p>

      <h3>Où il en est</h3>
      <p>{where}</p>
      {data.requests[0] && (
        <p>
          Sa demande : « {data.requests[0].title} » du {date(data.requests[0].createdAt)}, {data.requests[0].matchedCount}/{MAX_PROS_PER_REQUEST} pros.
        </p>
      )}
      {lastIn && (
        <blockquote>
          <span className="muted">Ce qu’il a écrit le {date(lastIn.at)} :</span> {short(lastIn.detail)}
        </blockquote>
      )}
      {lastOut && (
        <p className="muted">
          Dernier e-mail envoyé le {date(lastOut.at)} : « {lastOut.title} »
        </p>
      )}
      {lastCall && (
        <p className="muted">
          Dernier appel le {date(lastCall.at)} : {short(lastCall.detail, 200)}
        </p>
      )}

      {goal && (
        <>
          <h3>Le but de l’appel</h3>
          <p>{goal}</p>
        </>
      )}

      {isPro && (
        <>
          <h3>Ce que tu lui proposes</h3>
          <ul>
            <li>Des demandes de clients de son secteur et de sa zone, détaillées (besoin, délai, budget). {MAX_PROS_PER_REQUEST} pros au plus par demande.</li>
            <li>
              <strong>Les {WELCOME_LEADS} premiers contacts sont offerts</strong>, sans carte.
            </li>
            <li>
              Ensuite, <strong>chaque contact reçu se paie au prix de son secteur</strong>
              {countryName && ` (${countryName})`}, HTVA :
              <span className={styles.priceList}>
                {priced.map((x) => (
                  <span key={x.name}>
                    {x.name} <strong>{euros(x.cents, 'fr')}</strong>
                  </span>
                ))}
              </span>
            </li>
            <li>
              Il paie avec un solde qu’il recharge :{' '}
              {PACKS.map((pk) => `${PACK_NAME[pk.id]} ${euros(pk.payCents, 'fr')} (${euros(pk.creditCents, 'fr')} de crédit)`).join(' · ')}. Pas d’abonnement, pas d’engagement.
            </li>
            <li>
              Commission de {commission} HTVA seulement sur un devis que le client accepte sur YouSeed, à payer sous {COMMISSION_DUE_DAYS} jours. Rien si aucun devis n’est accepté.
            </li>
          </ul>
        </>
      )}

      {isClient && (
        <>
          <h3>Ce que tu lui proposes</h3>
          <ul>
            <li>C’est gratuit pour lui : il décrit son besoin, jusqu’à {MAX_PROS_PER_REQUEST} pros de sa région lui envoient un devis sur YouSeed.</li>
            <li>Son téléphone et son e-mail restent cachés : seul le pro dont il accepte le devis les reçoit.</li>
            <li>S’il refuse un devis, il peut demander un autre pro à la place, d’un clic.</li>
            <li>Une première réponse sous 48 heures.</li>
          </ul>
        </>
      )}

      <h3>Les questions qu’on te pose</h3>
      <dl className={styles.faq}>
        {isPro && (
          <>
            <dt>« Et après les {WELCOME_LEADS} contacts gratuits, c’est combien ? »</dt>
            <dd>
              Le prix du contact dans son secteur{sectors.length === 1 ? ` : ${euros(priced[0].cents, 'fr')} HTVA` : ' (liste ci-dessus)'}, débité de son solde quand la demande lui arrive. Il recharge quand il veut, à partir de {euros(PACKS[0].payCents, 'fr')}.
            </dd>
            <dt>« Il y a un abonnement ? »</dt>
            <dd>Non. Il ne paie que les contacts reçus, et la commission de {commission} si un client accepte son devis.</dd>
            <dt>« Combien de concurrents sur une demande ? »</dt>
            <dd>{MAX_PROS_PER_REQUEST} pros au plus. La demande attend 24 h (2 h si urgente ou dépannage) dans la liste où les pros la prennent ; ensuite, attribution automatique aux pros qui l’acceptent.</dd>
            <dt>« Et si le client ne répond jamais ? »</dt>
            <dd>Il le signale dans son espace pro sous 7 jours : le contact est recrédité automatiquement.</dd>
            <dt>« Pourquoi je n’ai pas son téléphone ? »</dt>
            <dd>Il écrit au client et envoie son devis sur YouSeed ; les coordonnées s’échangent quand le client accepte le devis. C’est ce qui protège le client, et ce sur quoi repose la commission.</dd>
          </>
        )}
        {isClient && (
          <>
            <dt>« C’est payant ? »</dt>
            <dd>Non, jamais pour le demandeur. Ce sont les pros qui paient les contacts.</dd>
            <dt>« Qui sont les pros ? »</dt>
            <dd>Des entreprises inscrites avec leur numéro d’entreprise, de son secteur et de sa région. Il voit leur note donnée par les clients précédents.</dd>
            <dt>« Je dois accepter un devis ? »</dt>
            <dd>Non. Il compare et n’accepte que s’il veut.</dd>
          </>
        )}
        <dt>« Je peux vous appeler ? »</dt>
        <dd>YouSeed n’a pas de service téléphonique : tout passe par la plateforme ou par e-mail.</dd>
      </dl>
    </details>
  )
}
