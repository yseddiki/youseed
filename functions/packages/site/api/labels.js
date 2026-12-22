// Written by `npm run build` (scripts/prerender.mjs) from src/data/sectors.ts and src/data/intake.ts. Do not edit.
module.exports = {
 "pompe-a-chaleur": {
  "services": {
   "pac-air-eau": {
    "fr": "PAC air-eau",
    "nl": "Lucht-waterwarmtepomp",
    "en": "Air-to-water heat pump"
   },
   "pac-air-air": {
    "fr": "PAC air-air / clim",
    "nl": "Lucht-luchtwarmtepomp / airco",
    "en": "Air-to-air / AC"
   },
   "geothermie": {
    "fr": "Géothermie",
    "nl": "Geothermie",
    "en": "Geothermal"
   },
   "chauffe-eau": {
    "fr": "Chauffe-eau thermodynamique",
    "nl": "Warmtepompboiler",
    "en": "Heat pump water heater"
   },
   "hybride": {
    "fr": "Pompe à chaleur hybride",
    "nl": "Hybride warmtepomp",
    "en": "Hybrid heat pump"
   },
   "chaudiere": {
    "fr": "Remplacement de chaudière",
    "nl": "Ketel vervangen",
    "en": "Boiler replacement"
   },
   "ventilation": {
    "fr": "Ventilation (VMC)",
    "nl": "Ventilatie",
    "en": "Ventilation"
   },
   "entretien": {
    "fr": "Entretien & dépannage",
    "nl": "Onderhoud & herstelling",
    "en": "Maintenance & repair"
   }
  },
  "questions": {
   "surface": {
    "label": {
     "fr": "Surface habitable",
     "nl": "Bewoonbare oppervlakte",
     "en": "Living area"
    },
    "options": {
     "lt100": {
      "fr": "Moins de 100 m²",
      "nl": "Minder dan 100 m²",
      "en": "Under 100 m²"
     },
     "100-150": {
      "fr": "100 à 150 m²",
      "nl": "100 tot 150 m²",
      "en": "100 to 150 m²"
     },
     "150-250": {
      "fr": "150 à 250 m²",
      "nl": "150 tot 250 m²",
      "en": "150 to 250 m²"
     },
     "gt250": {
      "fr": "Plus de 250 m²",
      "nl": "Meer dan 250 m²",
      "en": "Over 250 m²"
     }
    }
   },
   "chauffage": {
    "label": {
     "fr": "Chauffage actuel",
     "nl": "Huidige verwarming",
     "en": "Current heating"
    },
    "options": {
     "mazout": {
      "fr": "Mazout",
      "nl": "Stookolie",
      "en": "Oil"
     },
     "gaz": {
      "fr": "Gaz",
      "nl": "Gas",
      "en": "Gas"
     },
     "electrique": {
      "fr": "Électrique",
      "nl": "Elektrisch",
      "en": "Electric"
     },
     "autre": {
      "fr": "Autre ou aucun",
      "nl": "Andere of geen",
      "en": "Other or none"
     }
    }
   },
   "emetteurs": {
    "label": {
     "fr": "Diffusion de la chaleur",
     "nl": "Warmteafgifte",
     "en": "Heat distribution"
    },
    "options": {
     "radiateurs": {
      "fr": "Radiateurs",
      "nl": "Radiatoren",
      "en": "Radiators"
     },
     "sol": {
      "fr": "Chauffage par le sol",
      "nl": "Vloerverwarming",
      "en": "Underfloor heating"
     },
     "mixte": {
      "fr": "Les deux",
      "nl": "Beide",
      "en": "Both"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "pieces": {
    "label": {
     "fr": "Pièces à équiper",
     "nl": "Uit te rusten kamers",
     "en": "Rooms to equip"
    },
    "options": {
     "1": {
      "fr": "Une",
      "nl": "Eén",
      "en": "One"
     },
     "2-3": {
      "fr": "2 ou 3",
      "nl": "2 of 3",
      "en": "2 or 3"
     },
     "gt3": {
      "fr": "Plus de 3",
      "nl": "Meer dan 3",
      "en": "More than 3"
     }
    }
   },
   "usage": {
    "label": {
     "fr": "Surtout pour",
     "nl": "Vooral om te",
     "en": "Mainly for"
    },
    "options": {
     "froid": {
      "fr": "Rafraîchir",
      "nl": "Koelen",
      "en": "Cooling"
     },
     "chaud": {
      "fr": "Chauffer",
      "nl": "Verwarmen",
      "en": "Heating"
     },
     "deux": {
      "fr": "Les deux",
      "nl": "Beide",
      "en": "Both"
     }
    }
   },
   "personnes": {
    "label": {
     "fr": "Personnes dans le logement",
     "nl": "Personen in de woning",
     "en": "People in the home"
    },
    "options": {
     "1-2": {
      "fr": "1 ou 2",
      "nl": "1 of 2",
      "en": "1 or 2"
     },
     "3-4": {
      "fr": "3 ou 4",
      "nl": "3 of 4",
      "en": "3 or 4"
     },
     "gt4": {
      "fr": "Plus de 4",
      "nl": "Meer dan 4",
      "en": "More than 4"
     }
    }
   },
   "appareil": {
    "label": {
     "fr": "L’appareil",
     "nl": "Het toestel",
     "en": "The unit"
    },
    "options": {
     "pac": {
      "fr": "Pompe à chaleur",
      "nl": "Warmtepomp",
      "en": "Heat pump"
     },
     "clim": {
      "fr": "Climatisation",
      "nl": "Airco",
      "en": "Air conditioning"
     },
     "vmc": {
      "fr": "Ventilation",
      "nl": "Ventilatie",
      "en": "Ventilation"
     },
     "chauffe-eau": {
      "fr": "Chauffe-eau",
      "nl": "Boiler",
      "en": "Water heater"
     }
    }
   },
   "etat": {
    "label": {
     "fr": "Son état",
     "nl": "De toestand",
     "en": "Its condition"
    },
    "options": {
     "panne": {
      "fr": "En panne",
      "nl": "Stuk",
      "en": "Not working"
     },
     "bruit": {
      "fr": "Il marche mal ou fait du bruit",
      "nl": "Werkt slecht of maakt lawaai",
      "en": "Working badly or noisy"
     },
     "ok": {
      "fr": "Tout va bien, simple entretien",
      "nl": "Alles werkt, gewoon onderhoud",
      "en": "Fine, routine service"
     }
    }
   },
   "batiment": {
    "label": {
     "fr": "Type de bâtiment",
     "nl": "Type gebouw",
     "en": "Building type"
    },
    "options": {
     "maison-4f": {
      "fr": "Maison 4 façades",
      "nl": "Open bebouwing",
      "en": "Detached house"
     },
     "maison-23f": {
      "fr": "Maison 2 ou 3 façades",
      "nl": "Rijwoning of halfopen bebouwing",
      "en": "Terraced or semi-detached house"
     },
     "appartement": {
      "fr": "Appartement",
      "nl": "Appartement",
      "en": "Flat"
     },
     "pro": {
      "fr": "Bâtiment professionnel",
      "nl": "Bedrijfsgebouw",
      "en": "Commercial building"
     }
    }
   }
  },
  "timings": {},
  "photo": {
   "fr": "la chaudière et sa plaque, le tableau électrique, l’endroit prévu pour l’unité extérieure.",
   "nl": "de ketel en zijn kenplaat, de zekeringkast, de plaats voor de buitenunit.",
   "en": "the boiler and its nameplate, the fuse box, the spot planned for the outdoor unit."
  }
 },
 "bornes-de-recharge": {
  "services": {
   "maison": {
    "fr": "À la maison",
    "nl": "Thuis",
    "en": "At home"
   },
   "entreprise": {
    "fr": "Parking d’entreprise / flotte",
    "nl": "Bedrijfsparking / vloot",
    "en": "Company car park / fleet"
   },
   "copropriete": {
    "fr": "Copropriété",
    "nl": "Mede-eigendom",
    "en": "Residential building"
   },
   "public": {
    "fr": "Recharge publique / commerce",
    "nl": "Publiek laden / handelszaak",
    "en": "Public / retail charging"
   },
   "charge-rapide": {
    "fr": "Charge rapide (DC)",
    "nl": "Snelladers (DC)",
    "en": "DC fast charging"
   },
   "gestion-charge": {
    "fr": "Répartition de charge & refacturation",
    "nl": "Load balancing & verrekening",
    "en": "Load balancing & billing"
   },
   "depannage": {
    "fr": "Entretien & dépannage de bornes",
    "nl": "Onderhoud & herstelling van laadpalen",
    "en": "Charger maintenance & repair"
   }
  },
  "questions": {
   "nombre": {
    "label": {
     "fr": "Nombre de bornes",
     "nl": "Aantal laadpalen",
     "en": "Number of chargers"
    },
    "options": {
     "1": {
      "fr": "Une seule",
      "nl": "Eén",
      "en": "One"
     },
     "2-5": {
      "fr": "2 à 5",
      "nl": "2 tot 5",
      "en": "2 to 5"
     },
     "6-20": {
      "fr": "6 à 20",
      "nl": "6 tot 20",
      "en": "6 to 20"
     },
     "gt20": {
      "fr": "Plus de 20",
      "nl": "Meer dan 20",
      "en": "Over 20"
     }
    }
   },
   "emplacement": {
    "label": {
     "fr": "Emplacement",
     "nl": "Plaats",
     "en": "Location"
    },
    "options": {
     "garage": {
      "fr": "Garage",
      "nl": "Garage",
      "en": "Garage"
     },
     "allee": {
      "fr": "Allée ou carport",
      "nl": "Oprit of carport",
      "en": "Driveway or carport"
     },
     "souterrain": {
      "fr": "Parking souterrain",
      "nl": "Ondergrondse parking",
      "en": "Underground car park"
     },
     "exterieur": {
      "fr": "Parking extérieur",
      "nl": "Buitenparking",
      "en": "Outdoor car park"
     }
    }
   },
   "cable": {
    "label": {
     "fr": "Du tableau électrique à la voiture",
     "nl": "Van de zekeringkast tot de auto",
     "en": "From the fuse box to the car"
    },
    "options": {
     "lt5": {
      "fr": "Moins de 5 m",
      "nl": "Minder dan 5 m",
      "en": "Under 5 m"
     },
     "5-15": {
      "fr": "5 à 15 m",
      "nl": "5 tot 15 m",
      "en": "5 to 15 m"
     },
     "gt15": {
      "fr": "Plus de 15 m",
      "nl": "Meer dan 15 m",
      "en": "Over 15 m"
     }
    }
   },
   "raccordement": {
    "label": {
     "fr": "Raccordement électrique",
     "nl": "Elektrische aansluiting",
     "en": "Electrical connection"
    },
    "options": {
     "mono": {
      "fr": "Monophasé",
      "nl": "Eenfasig",
      "en": "Single-phase"
     },
     "tri230": {
      "fr": "Triphasé 3 × 230 V",
      "nl": "Driefasig 3 × 230 V",
      "en": "Three-phase 3 × 230 V"
     },
     "tri400": {
      "fr": "Triphasé 3 × 400 V + N",
      "nl": "Driefasig 3 × 400 V + N",
      "en": "Three-phase 3 × 400 V + N"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "puissance": {
    "label": {
     "fr": "Puissance souhaitée",
     "nl": "Gewenst vermogen",
     "en": "Power wanted"
    },
    "options": {
     "7kw": {
      "fr": "7,4 kW",
      "nl": "7,4 kW",
      "en": "7.4 kW"
     },
     "11kw": {
      "fr": "11 kW",
      "nl": "11 kW",
      "en": "11 kW"
     },
     "22kw": {
      "fr": "22 kW",
      "nl": "22 kW",
      "en": "22 kW"
     },
     "dc": {
      "fr": "Charge rapide (DC)",
      "nl": "Snelladen (DC)",
      "en": "Fast charging (DC)"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "panne": {
    "label": {
     "fr": "Le problème",
     "nl": "Het probleem",
     "en": "The problem"
    },
    "options": {
     "morte": {
      "fr": "La borne ne démarre plus",
      "nl": "De laadpaal start niet meer",
      "en": "The charger won’t start"
     },
     "coupe": {
      "fr": "La charge s’arrête ou fait sauter le disjoncteur",
      "nl": "Het laden stopt of de zekering springt",
      "en": "Charging stops or trips the breaker"
     },
     "badge": {
      "fr": "Badge ou application",
      "nl": "Badge of app",
      "en": "Badge or app"
     },
     "controle": {
      "fr": "Aucun, simple entretien",
      "nl": "Geen, gewoon onderhoud",
      "en": "None, routine service"
     }
    }
   },
   "statut": {
    "label": {
     "fr": "Le bien",
     "nl": "Het pand",
     "en": "The property"
    },
    "options": {
     "proprietaire": {
      "fr": "J’en suis propriétaire",
      "nl": "Ik ben eigenaar",
      "en": "I own it"
     },
     "locataire": {
      "fr": "J’en suis locataire",
      "nl": "Ik ben huurder",
      "en": "I rent it"
     },
     "gestionnaire": {
      "fr": "Je le gère (syndic, gestionnaire)",
      "nl": "Ik beheer het (syndicus, beheerder)",
      "en": "I manage it (property manager)"
     }
    }
   }
  },
  "timings": {},
  "photo": {
   "fr": "le tableau électrique ouvert, le compteur, l’endroit où la voiture se gare.",
   "nl": "de open zekeringkast, de meter, de plaats waar de auto staat.",
   "en": "the open fuse box, the meter, the spot where the car is parked."
  }
 },
 "toiture": {
  "services": {
   "renovation": {
    "fr": "Rénovation complète",
    "nl": "Volledige renovatie",
    "en": "Full renovation"
   },
   "reparation": {
    "fr": "Réparation / fuite",
    "nl": "Herstelling / lek",
    "en": "Repair / leak"
   },
   "isolation": {
    "fr": "Isolation du toit",
    "nl": "Dakisolatie",
    "en": "Roof insulation"
   },
   "toit-plat": {
    "fr": "Toit plat (EPDM, roofing)",
    "nl": "Plat dak (EPDM, roofing)",
    "en": "Flat roof (EPDM, felt)"
   },
   "zinguerie": {
    "fr": "Gouttières & zinguerie",
    "nl": "Dakgoten & zinkwerk",
    "en": "Gutters & flashing"
   },
   "charpente": {
    "fr": "Charpente",
    "nl": "Dakgebinte",
    "en": "Roof structure"
   },
   "fenetre-toit": {
    "fr": "Fenêtres de toit",
    "nl": "Dakramen",
    "en": "Roof windows"
   },
   "demoussage": {
    "fr": "Nettoyage & démoussage",
    "nl": "Dakreiniging & ontmossing",
    "en": "Cleaning & moss removal"
   },
   "toiture-verte": {
    "fr": "Toiture verte",
    "nl": "Groendak",
    "en": "Green roof"
   }
  },
  "questions": {
   "eau": {
    "label": {
     "fr": "L’eau entre dans la maison ?",
     "nl": "Komt er water binnen?",
     "en": "Is water getting in?"
    },
    "options": {
     "maintenant": {
      "fr": "Oui, en ce moment",
      "nl": "Ja, nu",
      "en": "Yes, right now"
     },
     "pluie": {
      "fr": "Seulement quand il pleut",
      "nl": "Alleen als het regent",
      "en": "Only when it rains"
     },
     "non": {
      "fr": "Non, un dégât visible dehors",
      "nl": "Nee, zichtbare schade buiten",
      "en": "No, damage visible outside"
     }
    }
   },
   "forme": {
    "label": {
     "fr": "Type de toit",
     "nl": "Type dak",
     "en": "Roof type"
    },
    "options": {
     "pente": {
      "fr": "Toit en pente",
      "nl": "Hellend dak",
      "en": "Pitched roof"
     },
     "plat": {
      "fr": "Toit plat",
      "nl": "Plat dak",
      "en": "Flat roof"
     },
     "mixte": {
      "fr": "Les deux",
      "nl": "Beide",
      "en": "Both"
     }
    }
   },
   "surface": {
    "label": {
     "fr": "Surface du toit",
     "nl": "Dakoppervlakte",
     "en": "Roof area"
    },
    "options": {
     "lt50": {
      "fr": "Moins de 50 m²",
      "nl": "Minder dan 50 m²",
      "en": "Under 50 m²"
     },
     "50-100": {
      "fr": "50 à 100 m²",
      "nl": "50 tot 100 m²",
      "en": "50 to 100 m²"
     },
     "100-200": {
      "fr": "100 à 200 m²",
      "nl": "100 tot 200 m²",
      "en": "100 to 200 m²"
     },
     "gt200": {
      "fr": "Plus de 200 m²",
      "nl": "Meer dan 200 m²",
      "en": "Over 200 m²"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "couverture": {
    "label": {
     "fr": "Couverture actuelle",
     "nl": "Huidige dakbedekking",
     "en": "Current covering"
    },
    "options": {
     "tuiles": {
      "fr": "Tuiles",
      "nl": "Dakpannen",
      "en": "Tiles"
     },
     "ardoises": {
      "fr": "Ardoises",
      "nl": "Leien",
      "en": "Slates"
     },
     "membrane": {
      "fr": "Roofing ou EPDM",
      "nl": "Roofing of EPDM",
      "en": "Felt or EPDM"
     },
     "autre": {
      "fr": "Zinc ou autre",
      "nl": "Zink of andere",
      "en": "Zinc or other"
     }
    }
   },
   "cote": {
    "label": {
     "fr": "Isoler",
     "nl": "Isoleren",
     "en": "Insulate"
    },
    "options": {
     "interieur": {
      "fr": "Par l’intérieur",
      "nl": "Langs binnen",
      "en": "From inside"
     },
     "exterieur": {
      "fr": "Par l’extérieur, avec la couverture",
      "nl": "Langs buiten, samen met de dakbedekking",
      "en": "From outside, with the covering"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "longueur": {
    "label": {
     "fr": "Longueur de gouttières",
     "nl": "Lengte van de dakgoten",
     "en": "Length of gutters"
    },
    "options": {
     "lt10": {
      "fr": "Moins de 10 m",
      "nl": "Minder dan 10 m",
      "en": "Under 10 m"
     },
     "10-30": {
      "fr": "10 à 30 m",
      "nl": "10 tot 30 m",
      "en": "10 to 30 m"
     },
     "gt30": {
      "fr": "Plus de 30 m",
      "nl": "Meer dan 30 m",
      "en": "Over 30 m"
     }
    }
   },
   "fenetres": {
    "label": {
     "fr": "Fenêtres de toit",
     "nl": "Dakramen",
     "en": "Roof windows"
    },
    "options": {
     "1": {
      "fr": "Une",
      "nl": "Eén",
      "en": "One"
     },
     "2-3": {
      "fr": "2 ou 3",
      "nl": "2 of 3",
      "en": "2 or 3"
     },
     "gt3": {
      "fr": "Plus de 3",
      "nl": "Meer dan 3",
      "en": "More than 3"
     }
    }
   },
   "pose": {
    "label": {
     "fr": "La pose",
     "nl": "De plaatsing",
     "en": "The fitting"
    },
    "options": {
     "remplacement": {
      "fr": "À la place d’une ancienne",
      "nl": "In de plaats van een oud",
      "en": "Replacing an old one"
     },
     "nouvelle": {
      "fr": "Nouvelle ouverture",
      "nl": "Nieuwe opening",
      "en": "New opening"
     }
    }
   },
   "bois": {
    "label": {
     "fr": "La charpente",
     "nl": "Het gebinte",
     "en": "The structure"
    },
    "options": {
     "abimee": {
      "fr": "Bois abîmé ou attaqué",
      "nl": "Beschadigd of aangetast hout",
      "en": "Damaged or infested timber"
     },
     "renforcer": {
      "fr": "À renforcer ou modifier",
      "nl": "Te versterken of aan te passen",
      "en": "To strengthen or alter"
     },
     "neuve": {
      "fr": "À construire",
      "nl": "Nieuw te bouwen",
      "en": "To build new"
     }
    }
   },
   "hauteur": {
    "label": {
     "fr": "Hauteur jusqu’au toit",
     "nl": "Hoogte tot het dak",
     "en": "Height up to the roof"
    },
    "options": {
     "rez": {
      "fr": "Un seul niveau",
      "nl": "Eén bouwlaag",
      "en": "Single storey"
     },
     "2-3": {
      "fr": "2 ou 3 niveaux",
      "nl": "2 of 3 bouwlagen",
      "en": "2 or 3 storeys"
     },
     "gt3": {
      "fr": "Plus haut",
      "nl": "Hoger",
      "en": "Higher"
     }
    }
   },
   "isolation": {
    "label": {
     "fr": "Toit déjà isolé ?",
     "nl": "Dak al geïsoleerd?",
     "en": "Roof already insulated?"
    },
    "options": {
     "oui": {
      "fr": "Oui",
      "nl": "Ja",
      "en": "Yes"
     },
     "non": {
      "fr": "Non",
      "nl": "Nee",
      "en": "No"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   }
  },
  "timings": {},
  "photo": {
   "fr": "le toit vu de la rue, l’endroit abîmé, les traces d’eau à l’intérieur.",
   "nl": "het dak gezien van op straat, de beschadigde plek, de watersporen binnen.",
   "en": "the roof seen from the street, the damaged spot, the water marks inside."
  }
 },
 "panneaux-solaires": {
  "services": {
   "panneaux": {
    "fr": "Panneaux photovoltaïques",
    "nl": "Zonnepanelen",
    "en": "Solar panels"
   },
   "batterie": {
    "fr": "Batterie domestique",
    "nl": "Thuisbatterij",
    "en": "Home battery"
   },
   "extension": {
    "fr": "Extension d’une installation",
    "nl": "Uitbreiding van een installatie",
    "en": "Extending a system"
   },
   "entretien": {
    "fr": "Entretien, onduleur, dépannage",
    "nl": "Onderhoud, omvormer, herstelling",
    "en": "Maintenance, inverter, repair"
   },
   "toit-pro": {
    "fr": "Toit d’entreprise ou d’immeuble",
    "nl": "Bedrijfs- of appartementsdak",
    "en": "Commercial or apartment roof"
   },
   "carport": {
    "fr": "Carport solaire",
    "nl": "Zonnecarport",
    "en": "Solar carport"
   },
   "nettoyage": {
    "fr": "Nettoyage de panneaux",
    "nl": "Reiniging van panelen",
    "en": "Panel cleaning"
   }
  },
  "questions": {
   "conso": {
    "label": {
     "fr": "Consommation d’électricité par an",
     "nl": "Elektriciteitsverbruik per jaar",
     "en": "Electricity use per year"
    },
    "options": {
     "lt3500": {
      "fr": "Moins de 3 500 kWh",
      "nl": "Minder dan 3 500 kWh",
      "en": "Under 3,500 kWh"
     },
     "3500-7000": {
      "fr": "3 500 à 7 000 kWh",
      "nl": "3 500 tot 7 000 kWh",
      "en": "3,500 to 7,000 kWh"
     },
     "gt7000": {
      "fr": "Plus de 7 000 kWh",
      "nl": "Meer dan 7 000 kWh",
      "en": "Over 7,000 kWh"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "poses": {
    "label": {
     "fr": "Panneaux déjà posés",
     "nl": "Panelen die er al liggen",
     "en": "Panels already installed"
    },
    "options": {
     "0": {
      "fr": "Aucun",
      "nl": "Geen",
      "en": "None"
     },
     "lt10": {
      "fr": "Moins de 10",
      "nl": "Minder dan 10",
      "en": "Under 10"
     },
     "10-20": {
      "fr": "10 à 20",
      "nl": "10 tot 20",
      "en": "10 to 20"
     },
     "gt20": {
      "fr": "Plus de 20",
      "nl": "Meer dan 20",
      "en": "Over 20"
     }
    }
   },
   "souci": {
    "label": {
     "fr": "Le problème",
     "nl": "Het probleem",
     "en": "The problem"
    },
    "options": {
     "arret": {
      "fr": "Plus aucune production",
      "nl": "Geen opbrengst meer",
      "en": "No output at all"
     },
     "baisse": {
      "fr": "Production en baisse",
      "nl": "Minder opbrengst",
      "en": "Lower output"
     },
     "onduleur": {
      "fr": "L’onduleur affiche une erreur",
      "nl": "De omvormer toont een fout",
      "en": "The inverter shows an error"
     },
     "controle": {
      "fr": "Aucun, simple contrôle",
      "nl": "Geen, gewone controle",
      "en": "None, routine check"
     }
    }
   },
   "toit": {
    "label": {
     "fr": "Type de toit",
     "nl": "Type dak",
     "en": "Roof type"
    },
    "options": {
     "pente": {
      "fr": "Toit en pente",
      "nl": "Hellend dak",
      "en": "Pitched roof"
     },
     "plat": {
      "fr": "Toit plat",
      "nl": "Plat dak",
      "en": "Flat roof"
     }
    }
   },
   "orientation": {
    "label": {
     "fr": "Le côté libre du toit regarde",
     "nl": "Het vrije dakvlak ligt op het",
     "en": "The free side of the roof faces"
    },
    "options": {
     "sud": {
      "fr": "Le sud",
      "nl": "Zuiden",
      "en": "South"
     },
     "est-ouest": {
      "fr": "L’est ou l’ouest",
      "nl": "Oosten of westen",
      "en": "East or west"
     },
     "nord": {
      "fr": "Le nord",
      "nl": "Noorden",
      "en": "North"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "batterie": {
    "label": {
     "fr": "Avec une batterie ?",
     "nl": "Met een batterij?",
     "en": "With a battery?"
    },
    "options": {
     "oui": {
      "fr": "Oui",
      "nl": "Ja",
      "en": "Yes"
     },
     "non": {
      "fr": "Non",
      "nl": "Nee",
      "en": "No"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "surface": {
    "label": {
     "fr": "Surface du toit",
     "nl": "Dakoppervlakte",
     "en": "Roof area"
    },
    "options": {
     "lt200": {
      "fr": "Moins de 200 m²",
      "nl": "Minder dan 200 m²",
      "en": "Under 200 m²"
     },
     "200-1000": {
      "fr": "200 à 1 000 m²",
      "nl": "200 tot 1 000 m²",
      "en": "200 to 1,000 m²"
     },
     "gt1000": {
      "fr": "Plus de 1 000 m²",
      "nl": "Meer dan 1 000 m²",
      "en": "Over 1,000 m²"
     }
    }
   },
   "places": {
    "label": {
     "fr": "Voitures à couvrir",
     "nl": "Aantal auto’s",
     "en": "Cars to cover"
    },
    "options": {
     "1": {
      "fr": "Une",
      "nl": "Eén",
      "en": "One"
     },
     "2": {
      "fr": "Deux",
      "nl": "Twee",
      "en": "Two"
     },
     "gt2": {
      "fr": "Plus de deux",
      "nl": "Meer dan twee",
      "en": "More than two"
     }
    }
   },
   "statut": {
    "label": {
     "fr": "Le bien",
     "nl": "Het pand",
     "en": "The property"
    },
    "options": {
     "proprietaire": {
      "fr": "J’en suis propriétaire",
      "nl": "Ik ben eigenaar",
      "en": "I own it"
     },
     "locataire": {
      "fr": "J’en suis locataire",
      "nl": "Ik ben huurder",
      "en": "I rent it"
     },
     "gestionnaire": {
      "fr": "Je le gère (syndic, gestionnaire)",
      "nl": "Ik beheer het (syndicus, beheerder)",
      "en": "I manage it (property manager)"
     }
    }
   }
  },
  "timings": {},
  "photo": {
   "fr": "le pan de toit concerné, le tableau électrique, l’onduleur s’il y en a un.",
   "nl": "het dakvlak, de zekeringkast, de omvormer als er een is.",
   "en": "the side of the roof, the fuse box, the inverter if there is one."
  }
 },
 "chassis": {
  "services": {
   "fenetres": {
    "fr": "Remplacement de châssis",
    "nl": "Ramen vervangen",
    "en": "Window replacement"
   },
   "porte": {
    "fr": "Porte d’entrée",
    "nl": "Voordeur",
    "en": "Front door"
   },
   "baie": {
    "fr": "Baie vitrée ou coulissant",
    "nl": "Schuifraam",
    "en": "Sliding or patio door"
   },
   "vitrage": {
    "fr": "Vitrage seul",
    "nl": "Enkel beglazing",
    "en": "Glazing only"
   },
   "volets": {
    "fr": "Volets & protections solaires",
    "nl": "Rolluiken & zonwering",
    "en": "Shutters & shading"
   },
   "porte-garage": {
    "fr": "Porte de garage",
    "nl": "Garagepoort",
    "en": "Garage door"
   },
   "veranda": {
    "fr": "Véranda & pergola",
    "nl": "Veranda & pergola",
    "en": "Conservatory & pergola"
   },
   "reparation": {
    "fr": "Réparation & réglage",
    "nl": "Herstelling & afstelling",
    "en": "Repair & adjustment"
   }
  },
  "questions": {
   "nombre": {
    "label": {
     "fr": "Combien ?",
     "nl": "Hoeveel?",
     "en": "How many?"
    },
    "options": {
     "1-3": {
      "fr": "1 à 3",
      "nl": "1 tot 3",
      "en": "1 to 3"
     },
     "4-8": {
      "fr": "4 à 8",
      "nl": "4 tot 8",
      "en": "4 to 8"
     },
     "9-15": {
      "fr": "9 à 15",
      "nl": "9 tot 15",
      "en": "9 to 15"
     },
     "gt15": {
      "fr": "Plus de 15",
      "nl": "Meer dan 15",
      "en": "Over 15"
     }
    }
   },
   "defaut": {
    "label": {
     "fr": "Le problème",
     "nl": "Het probleem",
     "en": "The problem"
    },
    "options": {
     "ferme-mal": {
      "fr": "Ferme mal ou coince",
      "nl": "Sluit slecht of klemt",
      "en": "Won’t close or sticks"
     },
     "vitre": {
      "fr": "Vitre cassée ou embuée",
      "nl": "Glas gebroken of beslagen",
      "en": "Glass broken or fogged"
     },
     "volet": {
      "fr": "Volet bloqué",
      "nl": "Rolluik geblokkeerd",
      "en": "Shutter stuck"
     },
     "air": {
      "fr": "De l’air ou de l’eau passe",
      "nl": "Er komt lucht of water door",
      "en": "Air or water gets through"
     }
    }
   },
   "materiau": {
    "label": {
     "fr": "Matériau souhaité",
     "nl": "Gewenst materiaal",
     "en": "Material wanted"
    },
    "options": {
     "pvc": {
      "fr": "PVC",
      "nl": "Pvc",
      "en": "PVC"
     },
     "alu": {
      "fr": "Aluminium",
      "nl": "Aluminium",
      "en": "Aluminium"
     },
     "bois": {
      "fr": "Bois",
      "nl": "Hout",
      "en": "Timber"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "vitrage": {
    "label": {
     "fr": "Vitrage souhaité",
     "nl": "Gewenste beglazing",
     "en": "Glazing wanted"
    },
    "options": {
     "double": {
      "fr": "Double vitrage",
      "nl": "Dubbel glas",
      "en": "Double glazing"
     },
     "triple": {
      "fr": "Triple vitrage",
      "nl": "Driedubbel glas",
      "en": "Triple glazing"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "pose": {
    "label": {
     "fr": "La pose",
     "nl": "De plaatsing",
     "en": "The fitting"
    },
    "options": {
     "remplacement": {
      "fr": "À la place de l’ancienne",
      "nl": "In de plaats van de oude",
      "en": "Replacing the old one"
     },
     "nouvelle": {
      "fr": "Nouvelle ouverture dans le mur",
      "nl": "Nieuwe opening in de muur",
      "en": "New opening in the wall"
     }
    }
   },
   "type-volet": {
    "label": {
     "fr": "Le type",
     "nl": "Het type",
     "en": "The type"
    },
    "options": {
     "roulant": {
      "fr": "Volets roulants",
      "nl": "Rolluiken",
      "en": "Roller shutters"
     },
     "battant": {
      "fr": "Volets battants",
      "nl": "Draailuiken",
      "en": "Hinged shutters"
     },
     "screen": {
      "fr": "Screens ou stores",
      "nl": "Screens of zonwering",
      "en": "Screens or awnings"
     }
    }
   },
   "type-porte": {
    "label": {
     "fr": "Le type",
     "nl": "Het type",
     "en": "The type"
    },
    "options": {
     "sectionnelle": {
      "fr": "Sectionnelle",
      "nl": "Sectionaalpoort",
      "en": "Sectional"
     },
     "basculante": {
      "fr": "Basculante",
      "nl": "Kantelpoort",
      "en": "Up-and-over"
     },
     "battante": {
      "fr": "Battante",
      "nl": "Draaipoort",
      "en": "Side-hinged"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "commande": {
    "label": {
     "fr": "Commande",
     "nl": "Bediening",
     "en": "Control"
    },
    "options": {
     "moteur": {
      "fr": "Électrique",
      "nl": "Elektrisch",
      "en": "Electric"
     },
     "manuel": {
      "fr": "Manuelle",
      "nl": "Manueel",
      "en": "Manual"
     }
    }
   },
   "projet": {
    "label": {
     "fr": "Le projet",
     "nl": "Het project",
     "en": "The project"
    },
    "options": {
     "veranda": {
      "fr": "Véranda fermée",
      "nl": "Gesloten veranda",
      "en": "Closed conservatory"
     },
     "pergola": {
      "fr": "Pergola",
      "nl": "Pergola",
      "en": "Pergola"
     },
     "renovation": {
      "fr": "Rénover l’existante",
      "nl": "De bestaande renoveren",
      "en": "Renovate the existing one"
     }
    }
   },
   "surface": {
    "label": {
     "fr": "Surface au sol",
     "nl": "Vloeroppervlakte",
     "en": "Floor area"
    },
    "options": {
     "lt15": {
      "fr": "Moins de 15 m²",
      "nl": "Minder dan 15 m²",
      "en": "Under 15 m²"
     },
     "15-30": {
      "fr": "15 à 30 m²",
      "nl": "15 tot 30 m²",
      "en": "15 to 30 m²"
     },
     "gt30": {
      "fr": "Plus de 30 m²",
      "nl": "Meer dan 30 m²",
      "en": "Over 30 m²"
     }
    }
   },
   "batiment": {
    "label": {
     "fr": "Type de bâtiment",
     "nl": "Type gebouw",
     "en": "Building type"
    },
    "options": {
     "maison": {
      "fr": "Maison",
      "nl": "Woning",
      "en": "House"
     },
     "appartement": {
      "fr": "Appartement",
      "nl": "Appartement",
      "en": "Flat"
     },
     "pro": {
      "fr": "Bâtiment professionnel",
      "nl": "Bedrijfsgebouw",
      "en": "Commercial building"
     }
    }
   }
  },
  "timings": {},
  "photo": {
   "fr": "chaque châssis de face, avec un mètre ruban si possible, et la façade entière.",
   "nl": "elk raam langs voren, met een rolmeter als het kan, en de hele gevel.",
   "en": "each window from the front, with a tape measure if possible, and the whole façade."
  }
 },
 "isolation-facade": {
  "services": {
   "murs-ext": {
    "fr": "Isolation des murs par l’extérieur + crépi",
    "nl": "Buitengevelisolatie + crepi",
    "en": "External wall insulation + render"
   },
   "murs-creux": {
    "fr": "Isolation des murs creux",
    "nl": "Spouwmuurisolatie",
    "en": "Cavity wall insulation"
   },
   "sol": {
    "fr": "Isolation du sol ou de la cave",
    "nl": "Vloer- of kelderisolatie",
    "en": "Floor or basement insulation"
   },
   "combles": {
    "fr": "Isolation des combles",
    "nl": "Zolderisolatie",
    "en": "Loft insulation"
   },
   "facade": {
    "fr": "Rénovation ou nettoyage de façade",
    "nl": "Gevelrenovatie of -reiniging",
    "en": "Façade renovation or cleaning"
   },
   "bardage": {
    "fr": "Bardage",
    "nl": "Gevelbekleding",
    "en": "Cladding"
   },
   "humidite": {
    "fr": "Traitement de l’humidité",
    "nl": "Vochtbestrijding",
    "en": "Damp treatment"
   },
   "audit": {
    "fr": "Audit énergétique",
    "nl": "Energieaudit",
    "en": "Energy audit"
   }
  },
  "questions": {
   "traces": {
    "label": {
     "fr": "L’humidité se voit",
     "nl": "Het vocht zit",
     "en": "The damp shows"
    },
    "options": {
     "bas": {
      "fr": "En bas des murs",
      "nl": "Onderaan de muren",
      "en": "At the bottom of the walls"
     },
     "moisi": {
      "fr": "En moisissures",
      "nl": "Als schimmel",
      "en": "As mould"
     },
     "cave": {
      "fr": "Dans la cave",
      "nl": "In de kelder",
      "en": "In the cellar"
     },
     "tache": {
      "fr": "En taches après la pluie",
      "nl": "Als vlekken na regen",
      "en": "As stains after rain"
     }
    }
   },
   "travail": {
    "label": {
     "fr": "À faire",
     "nl": "Te doen",
     "en": "To do"
    },
    "options": {
     "nettoyer": {
      "fr": "Nettoyer",
      "nl": "Reinigen",
      "en": "Clean"
     },
     "joints": {
      "fr": "Refaire les joints",
      "nl": "Voegen vernieuwen",
      "en": "Repoint"
     },
     "crepi": {
      "fr": "Crépir ou peindre",
      "nl": "Bepleisteren of schilderen",
      "en": "Render or paint"
     },
     "reparer": {
      "fr": "Réparer des fissures",
      "nl": "Scheuren herstellen",
      "en": "Repair cracks"
     }
    }
   },
   "surface": {
    "label": {
     "fr": "Surface à traiter",
     "nl": "Te behandelen oppervlakte",
     "en": "Area to treat"
    },
    "options": {
     "lt50": {
      "fr": "Moins de 50 m²",
      "nl": "Minder dan 50 m²",
      "en": "Under 50 m²"
     },
     "50-100": {
      "fr": "50 à 100 m²",
      "nl": "50 tot 100 m²",
      "en": "50 to 100 m²"
     },
     "100-200": {
      "fr": "100 à 200 m²",
      "nl": "100 tot 200 m²",
      "en": "100 to 200 m²"
     },
     "gt200": {
      "fr": "Plus de 200 m²",
      "nl": "Meer dan 200 m²",
      "en": "Over 200 m²"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "dessous": {
    "label": {
     "fr": "Sous le sol",
     "nl": "Onder de vloer",
     "en": "Under the floor"
    },
    "options": {
     "cave": {
      "fr": "Une cave",
      "nl": "Een kelder",
      "en": "A cellar"
     },
     "vide": {
      "fr": "Un vide sanitaire",
      "nl": "Een kruipruimte",
      "en": "A crawl space"
     },
     "terre": {
      "fr": "La terre",
      "nl": "Volle grond",
      "en": "Solid ground"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "grenier": {
    "label": {
     "fr": "Les combles",
     "nl": "De zolder",
     "en": "The loft"
    },
    "options": {
     "perdus": {
      "fr": "Vides, non aménagés",
      "nl": "Leeg, niet ingericht",
      "en": "Empty, not converted"
     },
     "habites": {
      "fr": "Aménagés ou à aménager",
      "nl": "Ingericht of in te richten",
      "en": "Converted or to be converted"
     }
    }
   },
   "annee": {
    "label": {
     "fr": "Année de construction",
     "nl": "Bouwjaar",
     "en": "Year built"
    },
    "options": {
     "avant-1945": {
      "fr": "Avant 1945",
      "nl": "Voor 1945",
      "en": "Before 1945"
     },
     "1945-1985": {
      "fr": "1945 à 1985",
      "nl": "1945 tot 1985",
      "en": "1945 to 1985"
     },
     "apres-1985": {
      "fr": "Après 1985",
      "nl": "Na 1985",
      "en": "After 1985"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "raison": {
    "label": {
     "fr": "L’audit sert à",
     "nl": "De audit dient om",
     "en": "The audit is for"
    },
    "options": {
     "travaux": {
      "fr": "Préparer des travaux ou des primes",
      "nl": "Werken of premies voor te bereiden",
      "en": "Planning works or grants"
     },
     "vente": {
      "fr": "Vendre ou louer",
      "nl": "Te verkopen of te verhuren",
      "en": "Selling or letting"
     },
     "achat": {
      "fr": "Acheter",
      "nl": "Te kopen",
      "en": "Buying"
     }
    }
   },
   "batiment": {
    "label": {
     "fr": "Type de bâtiment",
     "nl": "Type gebouw",
     "en": "Building type"
    },
    "options": {
     "maison-4f": {
      "fr": "Maison 4 façades",
      "nl": "Open bebouwing",
      "en": "Detached house"
     },
     "maison-23f": {
      "fr": "Maison 2 ou 3 façades",
      "nl": "Rijwoning of halfopen bebouwing",
      "en": "Terraced or semi-detached house"
     },
     "immeuble": {
      "fr": "Immeuble à appartements",
      "nl": "Appartementsgebouw",
      "en": "Apartment building"
     },
     "pro": {
      "fr": "Bâtiment professionnel",
      "nl": "Bedrijfsgebouw",
      "en": "Commercial building"
     }
    }
   },
   "statut": {
    "label": {
     "fr": "Le bien",
     "nl": "Het pand",
     "en": "The property"
    },
    "options": {
     "proprietaire": {
      "fr": "J’en suis propriétaire",
      "nl": "Ik ben eigenaar",
      "en": "I own it"
     },
     "locataire": {
      "fr": "J’en suis locataire",
      "nl": "Ik ben huurder",
      "en": "I rent it"
     },
     "gestionnaire": {
      "fr": "Je le gère (syndic, gestionnaire)",
      "nl": "Ik beheer het (syndicus, beheerder)",
      "en": "I manage it (property manager)"
     }
    }
   }
  },
  "timings": {},
  "photo": {
   "fr": "chaque façade en entier, puis de près les fissures ou les traces d’humidité.",
   "nl": "elke gevel volledig, daarna de scheuren of vochtplekken van dichtbij.",
   "en": "each façade in full, then the cracks or damp marks up close."
  }
 },
 "nettoyage": {
  "services": {
   "bureaux": {
    "fr": "Bureaux",
    "nl": "Kantoren",
    "en": "Offices"
   },
   "communs": {
    "fr": "Parties communes d’immeuble",
    "nl": "Gemene delen van een gebouw",
    "en": "Common areas of a building"
   },
   "vitres": {
    "fr": "Lavage de vitres",
    "nl": "Ramen wassen",
    "en": "Window cleaning"
   },
   "apres-travaux": {
    "fr": "Nettoyage après travaux",
    "nl": "Schoonmaak na werken",
    "en": "After-works cleaning"
   },
   "commerce": {
    "fr": "Commerce, horeca, cabinet",
    "nl": "Winkel, horeca, praktijk",
    "en": "Shop, hospitality, practice"
   },
   "industriel": {
    "fr": "Nettoyage industriel & entrepôts",
    "nl": "Industriële reiniging & magazijnen",
    "en": "Industrial & warehouse cleaning"
   },
   "sols": {
    "fr": "Moquettes & sols",
    "nl": "Tapijten & vloeren",
    "en": "Carpets & floors"
   },
   "desinfection": {
    "fr": "Désinfection",
    "nl": "Ontsmetting",
    "en": "Disinfection"
   }
  },
  "questions": {
   "surface": {
    "label": {
     "fr": "Surface à nettoyer",
     "nl": "Schoon te maken oppervlakte",
     "en": "Area to clean"
    },
    "options": {
     "lt100": {
      "fr": "Moins de 100 m²",
      "nl": "Minder dan 100 m²",
      "en": "Under 100 m²"
     },
     "100-300": {
      "fr": "100 à 300 m²",
      "nl": "100 tot 300 m²",
      "en": "100 to 300 m²"
     },
     "300-1000": {
      "fr": "300 à 1 000 m²",
      "nl": "300 tot 1 000 m²",
      "en": "300 to 1,000 m²"
     },
     "gt1000": {
      "fr": "Plus de 1 000 m²",
      "nl": "Meer dan 1 000 m²",
      "en": "Over 1,000 m²"
     }
    }
   },
   "etages": {
    "label": {
     "fr": "Étages de l’immeuble",
     "nl": "Verdiepingen van het gebouw",
     "en": "Floors in the building"
    },
    "options": {
     "1-3": {
      "fr": "1 à 3",
      "nl": "1 tot 3",
      "en": "1 to 3"
     },
     "4-8": {
      "fr": "4 à 8",
      "nl": "4 tot 8",
      "en": "4 to 8"
     },
     "gt8": {
      "fr": "Plus de 8",
      "nl": "Meer dan 8",
      "en": "Over 8"
     }
    }
   },
   "fenetres": {
    "label": {
     "fr": "Nombre de fenêtres",
     "nl": "Aantal ramen",
     "en": "Number of windows"
    },
    "options": {
     "lt20": {
      "fr": "Moins de 20",
      "nl": "Minder dan 20",
      "en": "Under 20"
     },
     "20-50": {
      "fr": "20 à 50",
      "nl": "20 tot 50",
      "en": "20 to 50"
     },
     "gt50": {
      "fr": "Plus de 50",
      "nl": "Meer dan 50",
      "en": "Over 50"
     }
    }
   },
   "acces": {
    "label": {
     "fr": "Accès aux vitres",
     "nl": "Toegang tot de ramen",
     "en": "Access to the windows"
    },
    "options": {
     "sol": {
      "fr": "Depuis le sol",
      "nl": "Vanaf de grond",
      "en": "From the ground"
     },
     "interieur": {
      "fr": "En étage, depuis l’intérieur",
      "nl": "Op verdieping, langs binnen",
      "en": "Upper floors, from inside"
     },
     "nacelle": {
      "fr": "Il faut une nacelle ou une corde",
      "nl": "Hoogwerker of touw nodig",
      "en": "A lift or ropes are needed"
     }
    }
   },
   "chantier": {
    "label": {
     "fr": "Ce qui reste",
     "nl": "Wat er blijft",
     "en": "What is left"
    },
    "options": {
     "poussiere": {
      "fr": "De la poussière",
      "nl": "Stof",
      "en": "Dust"
     },
     "traces": {
      "fr": "Traces de peinture, colle, ciment",
      "nl": "Sporen van verf, lijm, cement",
      "en": "Paint, glue or cement marks"
     },
     "dechets": {
      "fr": "Des déchets à évacuer",
      "nl": "Afval om af te voeren",
      "en": "Waste to remove"
     }
    }
   },
   "sol": {
    "label": {
     "fr": "Le sol",
     "nl": "De vloer",
     "en": "The floor"
    },
    "options": {
     "moquette": {
      "fr": "Moquette",
      "nl": "Tapijt",
      "en": "Carpet"
     },
     "dur": {
      "fr": "Carrelage ou pierre",
      "nl": "Tegels of steen",
      "en": "Tiles or stone"
     },
     "souple": {
      "fr": "Vinyle ou lino",
      "nl": "Vinyl of lino",
      "en": "Vinyl or lino"
     },
     "parquet": {
      "fr": "Parquet",
      "nl": "Parket",
      "en": "Wood"
     }
    }
   },
   "frequence": {
    "label": {
     "fr": "Fréquence",
     "nl": "Frequentie",
     "en": "Frequency"
    },
    "options": {
     "ponctuel": {
      "fr": "Une seule fois",
      "nl": "Eenmalig",
      "en": "One-off"
     },
     "mensuel": {
      "fr": "Une ou deux fois par mois",
      "nl": "Eén of twee keer per maand",
      "en": "Once or twice a month"
     },
     "hebdo": {
      "fr": "Une fois par semaine",
      "nl": "Eén keer per week",
      "en": "Once a week"
     },
     "2-3-semaine": {
      "fr": "2 à 3 fois par semaine",
      "nl": "2 tot 3 keer per week",
      "en": "2 to 3 times a week"
     },
     "quotidien": {
      "fr": "Tous les jours ouvrables",
      "nl": "Elke werkdag",
      "en": "Every working day"
     }
    }
   },
   "horaire": {
    "label": {
     "fr": "Horaire",
     "nl": "Tijdstip",
     "en": "Time of day"
    },
    "options": {
     "journee": {
      "fr": "En journée",
      "nl": "Overdag",
      "en": "During the day"
     },
     "hors-heures": {
      "fr": "Tôt le matin ou le soir",
      "nl": "Vroeg in de ochtend of ’s avonds",
      "en": "Early morning or evening"
     },
     "indifferent": {
      "fr": "Peu importe",
      "nl": "Maakt niet uit",
      "en": "No preference"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Dès que possible",
    "nl": "Zo snel mogelijk",
    "en": "As soon as possible"
   },
   "later": {
    "fr": "Date encore ouverte",
    "nl": "Datum nog open",
    "en": "Date still open"
   }
  },
  "photo": {
   "fr": "les pièces principales, les sanitaires, les sols et les vitres à traiter.",
   "nl": "de belangrijkste ruimtes, het sanitair, de vloeren en de ramen.",
   "en": "the main rooms, the toilets, the floors and windows to clean."
  }
 },
 "jardin": {
  "services": {
   "entretien": {
    "fr": "Entretien régulier",
    "nl": "Regelmatig onderhoud",
    "en": "Regular maintenance"
   },
   "haies": {
    "fr": "Taille de haies & élagage",
    "nl": "Hagen snoeien & boomverzorging",
    "en": "Hedge trimming & tree work"
   },
   "amenagement": {
    "fr": "Aménagement de jardin",
    "nl": "Tuinaanleg",
    "en": "Landscaping"
   },
   "terrasse": {
    "fr": "Terrasse, allée, clôture",
    "nl": "Terras, oprit, omheining",
    "en": "Patio, driveway, fencing"
   },
   "abattage": {
    "fr": "Abattage d’arbres",
    "nl": "Bomen vellen",
    "en": "Tree felling"
   },
   "pelouse": {
    "fr": "Pelouse & gazon en rouleaux",
    "nl": "Gazon & graszoden",
    "en": "Lawn & turf"
   },
   "arrosage": {
    "fr": "Arrosage automatique",
    "nl": "Automatische beregening",
    "en": "Irrigation"
   },
   "deneigement": {
    "fr": "Déneigement & salage",
    "nl": "Sneeuwruimen & strooien",
    "en": "Snow clearing & gritting"
   },
   "sapin": {
    "fr": "Sapin de Noël : livraison, installation, plantation",
    "nl": "Kerstboom: levering, plaatsing, aanplanting",
    "en": "Christmas tree: delivery, setup, planting"
   }
  },
  "questions": {
   "longueur": {
    "label": {
     "fr": "Longueur de haie",
     "nl": "Lengte van de haag",
     "en": "Length of hedge"
    },
    "options": {
     "lt10": {
      "fr": "Moins de 10 m",
      "nl": "Minder dan 10 m",
      "en": "Under 10 m"
     },
     "10-30": {
      "fr": "10 à 30 m",
      "nl": "10 tot 30 m",
      "en": "10 to 30 m"
     },
     "gt30": {
      "fr": "Plus de 30 m",
      "nl": "Meer dan 30 m",
      "en": "Over 30 m"
     }
    }
   },
   "hauteur": {
    "label": {
     "fr": "Hauteur",
     "nl": "Hoogte",
     "en": "Height"
    },
    "options": {
     "lt2": {
      "fr": "Moins de 2 m",
      "nl": "Minder dan 2 m",
      "en": "Under 2 m"
     },
     "2-4": {
      "fr": "2 à 4 m",
      "nl": "2 tot 4 m",
      "en": "2 to 4 m"
     },
     "gt4": {
      "fr": "Plus de 4 m",
      "nl": "Meer dan 4 m",
      "en": "Over 4 m"
     }
    }
   },
   "arbres": {
    "label": {
     "fr": "Arbres à abattre",
     "nl": "Te vellen bomen",
     "en": "Trees to fell"
    },
    "options": {
     "1": {
      "fr": "Un",
      "nl": "Eén",
      "en": "One"
     },
     "2-5": {
      "fr": "2 à 5",
      "nl": "2 tot 5",
      "en": "2 to 5"
     },
     "gt5": {
      "fr": "Plus de 5",
      "nl": "Meer dan 5",
      "en": "More than 5"
     }
    }
   },
   "taille": {
    "label": {
     "fr": "Le plus grand mesure",
     "nl": "De grootste is",
     "en": "The tallest is"
    },
    "options": {
     "lt10": {
      "fr": "Moins de 10 m",
      "nl": "Minder dan 10 m",
      "en": "Under 10 m"
     },
     "10-20": {
      "fr": "10 à 20 m",
      "nl": "10 tot 20 m",
      "en": "10 to 20 m"
     },
     "gt20": {
      "fr": "Plus de 20 m",
      "nl": "Meer dan 20 m",
      "en": "Over 20 m"
     }
    }
   },
   "autour": {
    "label": {
     "fr": "Autour de l’arbre",
     "nl": "Rond de boom",
     "en": "Around the tree"
    },
    "options": {
     "libre": {
      "fr": "Place libre pour tomber",
      "nl": "Vrije ruimte om te vallen",
      "en": "Clear space to fall"
     },
     "serre": {
      "fr": "Maison, clôture ou câble tout près",
      "nl": "Huis, omheining of kabel vlakbij",
      "en": "House, fence or cable close by"
     }
    }
   },
   "ouvrage": {
    "label": {
     "fr": "À construire",
     "nl": "Te bouwen",
     "en": "To build"
    },
    "options": {
     "terrasse": {
      "fr": "Une terrasse",
      "nl": "Een terras",
      "en": "A patio"
     },
     "allee": {
      "fr": "Une allée",
      "nl": "Een oprit",
      "en": "A driveway"
     },
     "cloture": {
      "fr": "Une clôture",
      "nl": "Een omheining",
      "en": "A fence"
     }
    }
   },
   "matiere": {
    "label": {
     "fr": "Matériau",
     "nl": "Materiaal",
     "en": "Material"
    },
    "options": {
     "pierre": {
      "fr": "Pierre, dalles ou pavés",
      "nl": "Natuursteen, tegels of klinkers",
      "en": "Stone, slabs or pavers"
     },
     "bois": {
      "fr": "Bois ou composite",
      "nl": "Hout of composiet",
      "en": "Wood or composite"
     },
     "autre": {
      "fr": "Gravier, métal ou autre",
      "nl": "Grind, metaal of andere",
      "en": "Gravel, metal or other"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "mesure": {
    "label": {
     "fr": "Taille",
     "nl": "Grootte",
     "en": "Size"
    },
    "options": {
     "lt20": {
      "fr": "Moins de 20 m² ou m",
      "nl": "Minder dan 20 m² of m",
      "en": "Under 20 m² or m"
     },
     "20-50": {
      "fr": "20 à 50 m² ou m",
      "nl": "20 tot 50 m² of m",
      "en": "20 to 50 m² or m"
     },
     "gt50": {
      "fr": "Plus de 50 m² ou m",
      "nl": "Meer dan 50 m² of m",
      "en": "Over 50 m² or m"
     }
    }
   },
   "surface": {
    "label": {
     "fr": "Surface du terrain",
     "nl": "Oppervlakte van het terrein",
     "en": "Size of the grounds"
    },
    "options": {
     "lt100": {
      "fr": "Moins de 100 m²",
      "nl": "Minder dan 100 m²",
      "en": "Under 100 m²"
     },
     "100-500": {
      "fr": "100 à 500 m²",
      "nl": "100 tot 500 m²",
      "en": "100 to 500 m²"
     },
     "500-2000": {
      "fr": "500 à 2 000 m²",
      "nl": "500 tot 2 000 m²",
      "en": "500 to 2,000 m²"
     },
     "gt2000": {
      "fr": "Plus de 2 000 m²",
      "nl": "Meer dan 2 000 m²",
      "en": "Over 2,000 m²"
     }
    }
   },
   "gazon": {
    "label": {
     "fr": "La pelouse",
     "nl": "Het gazon",
     "en": "The lawn"
    },
    "options": {
     "rouleaux": {
      "fr": "En rouleaux",
      "nl": "Graszoden",
      "en": "Turf"
     },
     "semis": {
      "fr": "À semer",
      "nl": "In te zaaien",
      "en": "Seeded"
     },
     "reparer": {
      "fr": "À remettre en état",
      "nl": "Te herstellen",
      "en": "To restore"
     }
    }
   },
   "frequence": {
    "label": {
     "fr": "Fréquence",
     "nl": "Frequentie",
     "en": "Frequency"
    },
    "options": {
     "ponctuel": {
      "fr": "Une seule fois",
      "nl": "Eenmalig",
      "en": "One-off"
     },
     "saison": {
      "fr": "Quelques passages par an",
      "nl": "Enkele beurten per jaar",
      "en": "A few visits a year"
     },
     "mensuel": {
      "fr": "Chaque mois",
      "nl": "Elke maand",
      "en": "Every month"
     },
     "contrat": {
      "fr": "Contrat à l’année",
      "nl": "Jaarcontract",
      "en": "Yearly contract"
     }
    }
   },
   "dechets": {
    "label": {
     "fr": "Emporter les déchets verts ?",
     "nl": "Groenafval meenemen?",
     "en": "Take the green waste away?"
    },
    "options": {
     "oui": {
      "fr": "Oui",
      "nl": "Ja",
      "en": "Yes"
     },
     "non": {
      "fr": "Non",
      "nl": "Nee",
      "en": "No"
     }
    }
   },
   "sapin": {
    "label": {
     "fr": "Hauteur du sapin",
     "nl": "Hoogte van de boom",
     "en": "Height of the tree"
    },
    "options": {
     "lt150": {
      "fr": "Moins de 1,50 m",
      "nl": "Minder dan 1,50 m",
      "en": "Under 1.5 m"
     },
     "150-200": {
      "fr": "1,50 à 2 m",
      "nl": "1,50 tot 2 m",
      "en": "1.5 to 2 m"
     },
     "gt200": {
      "fr": "Plus de 2 m",
      "nl": "Meer dan 2 m",
      "en": "Over 2 m"
     }
    }
   },
   "apres-fetes": {
    "label": {
     "fr": "Après les fêtes",
     "nl": "Na de feestdagen",
     "en": "After the holidays"
    },
    "options": {
     "reprise": {
      "fr": "Venir le reprendre",
      "nl": "Weer komen ophalen",
      "en": "Collect it"
     },
     "planter": {
      "fr": "Le planter au jardin",
      "nl": "In de tuin planten",
      "en": "Plant it in the garden"
     },
     "garder": {
      "fr": "Rien, je m’en occupe",
      "nl": "Niets, dat doe ik zelf",
      "en": "Nothing, I’ll handle it"
     }
    }
   },
   "lieu": {
    "label": {
     "fr": "Le terrain",
     "nl": "Het terrein",
     "en": "The grounds"
    },
    "options": {
     "maison": {
      "fr": "Jardin d’une maison",
      "nl": "Tuin van een woning",
      "en": "Garden of a house"
     },
     "copropriete": {
      "fr": "Copropriété",
      "nl": "Mede-eigendom",
      "en": "Apartment building"
     },
     "entreprise": {
      "fr": "Entreprise ou commerce",
      "nl": "Bedrijf of handelszaak",
      "en": "Company or shop"
     },
     "public": {
      "fr": "Commune, école, association",
      "nl": "Gemeente, school, vereniging",
      "en": "Municipality, school, non-profit"
     }
    }
   }
  },
  "timings": {},
  "photo": {
   "fr": "le jardin depuis la maison, l’accès, la haie ou l’arbre avec une personne de dos pour l’échelle.",
   "nl": "de tuin gezien vanuit het huis, de toegang, de haag of boom met iemand op de rug gezien als schaal.",
   "en": "the garden from the house, the way in, the hedge or tree with someone seen from behind for scale."
  }
 },
 "traiteur": {
  "services": {
   "petit-dejeuner": {
    "fr": "Petit-déjeuner & viennoiseries",
    "nl": "Ontbijt & koffiekoeken",
    "en": "Breakfast & pastries"
   },
   "lunch": {
    "fr": "Lunch & sandwiches",
    "nl": "Lunch & broodjes",
    "en": "Lunch & sandwiches"
   },
   "fruits": {
    "fr": "Fruits & snacks au bureau",
    "nl": "Fruit & snacks op kantoor",
    "en": "Office fruit & snacks"
   },
   "evenement": {
    "fr": "Réception, drink, événement",
    "nl": "Receptie, drink, event",
    "en": "Reception, drinks, event"
   },
   "patisserie": {
    "fr": "Cookies, pâtisseries & gâteaux",
    "nl": "Cookies, gebak & taart",
    "en": "Cookies, pastries & cakes"
   },
   "repas-chauds": {
    "fr": "Repas chauds & buffets",
    "nl": "Warme maaltijden & buffetten",
    "en": "Hot meals & buffets"
   },
   "boissons": {
    "fr": "Café & boissons au bureau",
    "nl": "Koffie & dranken op kantoor",
    "en": "Office coffee & drinks"
   }
  },
  "questions": {
   "personnes": {
    "label": {
     "fr": "Nombre de personnes",
     "nl": "Aantal personen",
     "en": "Number of people"
    },
    "options": {
     "lt10": {
      "fr": "Moins de 10",
      "nl": "Minder dan 10",
      "en": "Under 10"
     },
     "10-30": {
      "fr": "10 à 30",
      "nl": "10 tot 30",
      "en": "10 to 30"
     },
     "30-100": {
      "fr": "30 à 100",
      "nl": "30 tot 100",
      "en": "30 to 100"
     },
     "gt100": {
      "fr": "Plus de 100",
      "nl": "Meer dan 100",
      "en": "Over 100"
     }
    }
   },
   "formule": {
    "label": {
     "fr": "La formule",
     "nl": "De formule",
     "en": "The format"
    },
    "options": {
     "drink": {
      "fr": "Drink et bouchées",
      "nl": "Drink met hapjes",
      "en": "Drinks and canapés"
     },
     "buffet": {
      "fr": "Buffet",
      "nl": "Buffet",
      "en": "Buffet"
     },
     "assis": {
      "fr": "Repas assis",
      "nl": "Zittend diner",
      "en": "Seated meal"
     },
     "truck": {
      "fr": "Food truck ou barbecue",
      "nl": "Foodtruck of barbecue",
      "en": "Food truck or barbecue"
     }
    }
   },
   "frequence": {
    "label": {
     "fr": "Fréquence",
     "nl": "Frequentie",
     "en": "Frequency"
    },
    "options": {
     "ponctuel": {
      "fr": "Une seule fois",
      "nl": "Eenmalig",
      "en": "One-off"
     },
     "mensuel": {
      "fr": "Chaque mois",
      "nl": "Elke maand",
      "en": "Every month"
     },
     "hebdo": {
      "fr": "Chaque semaine",
      "nl": "Elke week",
      "en": "Every week"
     },
     "quotidien": {
      "fr": "Tous les jours ouvrables",
      "nl": "Elke werkdag",
      "en": "Every working day"
     }
    }
   },
   "service": {
    "label": {
     "fr": "Livraison",
     "nl": "Levering",
     "en": "Delivery"
    },
    "options": {
     "livraison": {
      "fr": "Livraison seule",
      "nl": "Enkel levering",
      "en": "Delivery only"
     },
     "installation": {
      "fr": "Livraison et mise en place",
      "nl": "Levering en opstelling",
      "en": "Delivery and set-up"
     },
     "sur-place": {
      "fr": "Avec service sur place",
      "nl": "Met bediening ter plaatse",
      "en": "With staff on site"
     }
    }
   },
   "boisson": {
    "label": {
     "fr": "Il faut",
     "nl": "Er is nodig",
     "en": "What is needed"
    },
    "options": {
     "machine": {
      "fr": "Une machine et ses recharges",
      "nl": "Een toestel met navullingen",
      "en": "A machine and its refills"
     },
     "recharges": {
      "fr": "Les recharges seulement",
      "nl": "Enkel navullingen",
      "en": "Refills only"
     },
     "froid": {
      "fr": "Des boissons fraîches",
      "nl": "Frisdranken en water",
      "en": "Cold drinks"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Dans les 2 semaines",
    "nl": "Binnen 2 weken",
    "en": "Within 2 weeks"
   },
   "later": {
    "fr": "Date encore ouverte",
    "nl": "Datum nog open",
    "en": "Date still open"
   }
  },
  "photo": null
 },
 "developpement-web": {
  "services": {
   "site-vitrine": {
    "fr": "Site vitrine",
    "nl": "Bedrijfswebsite",
    "en": "Company website"
   },
   "e-commerce": {
    "fr": "Boutique en ligne",
    "nl": "Webshop",
    "en": "Online shop"
   },
   "application": {
    "fr": "Application web sur mesure",
    "nl": "Webapplicatie op maat",
    "en": "Custom web application"
   },
   "refonte": {
    "fr": "Refonte d’un site existant",
    "nl": "Vernieuwing van een bestaande site",
    "en": "Redesign of an existing site"
   },
   "maintenance": {
    "fr": "Maintenance & corrections",
    "nl": "Onderhoud & fixes",
    "en": "Maintenance & fixes"
   },
   "seo": {
    "fr": "Référencement (SEO)",
    "nl": "Vindbaarheid (SEO)",
    "en": "Search optimisation (SEO)"
   },
   "app-mobile": {
    "fr": "Application mobile",
    "nl": "Mobiele app",
    "en": "Mobile app"
   }
  },
  "questions": {
   "but": {
    "label": {
     "fr": "Le site doit surtout",
     "nl": "De site moet vooral",
     "en": "The site should mainly"
    },
    "options": {
     "presenter": {
      "fr": "Présenter l’activité",
      "nl": "De activiteit voorstellen",
      "en": "Present the business"
     },
     "contacts": {
      "fr": "Amener des demandes de clients",
      "nl": "Aanvragen van klanten opleveren",
      "en": "Bring in client enquiries"
     },
     "rdv": {
      "fr": "Prendre des rendez-vous",
      "nl": "Afspraken boeken",
      "en": "Take bookings"
     }
    }
   },
   "stade": {
    "label": {
     "fr": "Où en est le projet",
     "nl": "Hoever staat het project",
     "en": "Where the project stands"
    },
    "options": {
     "idee": {
      "fr": "Une idée",
      "nl": "Een idee",
      "en": "An idea"
     },
     "cahier": {
      "fr": "Fonctions déjà écrites",
      "nl": "Functies al beschreven",
      "en": "Features already written down"
     },
     "maquettes": {
      "fr": "Maquettes prêtes",
      "nl": "Ontwerpen klaar",
      "en": "Designs ready"
     },
     "reprise": {
      "fr": "Application existante à reprendre",
      "nl": "Bestaande app over te nemen",
      "en": "Existing app to take over"
     }
    }
   },
   "utilisateurs": {
    "label": {
     "fr": "Qui va s’en servir",
     "nl": "Wie gaat ze gebruiken",
     "en": "Who will use it"
    },
    "options": {
     "clients": {
      "fr": "Des clients",
      "nl": "Klanten",
      "en": "Customers"
     },
     "equipe": {
      "fr": "L’équipe, en interne",
      "nl": "Het team, intern",
      "en": "The team, internally"
     },
     "deux": {
      "fr": "Les deux",
      "nl": "Beide",
      "en": "Both"
     }
    }
   },
   "produits": {
    "label": {
     "fr": "Produits à vendre",
     "nl": "Te verkopen producten",
     "en": "Products to sell"
    },
    "options": {
     "lt50": {
      "fr": "Moins de 50",
      "nl": "Minder dan 50",
      "en": "Under 50"
     },
     "50-500": {
      "fr": "50 à 500",
      "nl": "50 tot 500",
      "en": "50 to 500"
     },
     "gt500": {
      "fr": "Plus de 500",
      "nl": "Meer dan 500",
      "en": "Over 500"
     }
    }
   },
   "pages": {
    "label": {
     "fr": "Nombre de pages",
     "nl": "Aantal pagina’s",
     "en": "Number of pages"
    },
    "options": {
     "1-5": {
      "fr": "1 à 5",
      "nl": "1 tot 5",
      "en": "1 to 5"
     },
     "6-15": {
      "fr": "6 à 15",
      "nl": "6 tot 15",
      "en": "6 to 15"
     },
     "gt15": {
      "fr": "Plus de 15",
      "nl": "Meer dan 15",
      "en": "Over 15"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "outil": {
    "label": {
     "fr": "Le site actuel est fait avec",
     "nl": "De huidige site is gemaakt met",
     "en": "The current site is built with"
    },
    "options": {
     "wordpress": {
      "fr": "WordPress",
      "nl": "WordPress",
      "en": "WordPress"
     },
     "cle-en-main": {
      "fr": "Wix, Shopify…",
      "nl": "Wix, Shopify…",
      "en": "Wix, Shopify…"
     },
     "sur-mesure": {
      "fr": "Du code sur mesure",
      "nl": "Code op maat",
      "en": "Custom code"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "rythme": {
    "label": {
     "fr": "Le besoin",
     "nl": "De vraag",
     "en": "The need"
    },
    "options": {
     "correction": {
      "fr": "Corriger un problème",
      "nl": "Een probleem oplossen",
      "en": "Fix a problem"
     },
     "suivi": {
      "fr": "Un suivi chaque mois",
      "nl": "Maandelijkse opvolging",
      "en": "Monthly upkeep"
     }
    }
   },
   "portee": {
    "label": {
     "fr": "Être trouvé",
     "nl": "Gevonden worden",
     "en": "Be found"
    },
    "options": {
     "ville": {
      "fr": "Dans une ville ou une région",
      "nl": "In een stad of regio",
      "en": "In a town or region"
     },
     "pays": {
      "fr": "Dans tout le pays",
      "nl": "In het hele land",
      "en": "Across the country"
     },
     "monde": {
      "fr": "Dans plusieurs pays",
      "nl": "In meerdere landen",
      "en": "In several countries"
     }
    }
   },
   "contenu": {
    "label": {
     "fr": "Textes et images",
     "nl": "Teksten en beelden",
     "en": "Copy and images"
    },
    "options": {
     "prets": {
      "fr": "Déjà prêts",
      "nl": "Al klaar",
      "en": "Ready"
     },
     "mixte": {
      "fr": "En partie",
      "nl": "Gedeeltelijk",
      "en": "Partly"
     },
     "a-faire": {
      "fr": "À créer",
      "nl": "Nog te maken",
      "en": "To be created"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Dès que possible",
    "nl": "Zo snel mogelijk",
    "en": "As soon as possible"
   }
  },
  "photo": {
   "fr": "des captures d’écran du site actuel ou d’un site qui plaît, sans adresse ni numéro visible.",
   "nl": "schermafbeeldingen van de huidige site of van een site die bevalt, zonder zichtbaar adres of nummer.",
   "en": "screenshots of the current site or of one you like, with no visible address or number."
  }
 },
 "serrurerie": {
  "services": {
   "ouverture": {
    "fr": "Ouverture de porte",
    "nl": "Deur openen",
    "en": "Door opening"
   },
   "cylindre": {
    "fr": "Changement de cylindre ou de serrure",
    "nl": "Cilinder of slot vervangen",
    "en": "Cylinder or lock replacement"
   },
   "multipoint": {
    "fr": "Serrure 3 points",
    "nl": "Driepuntsslot",
    "en": "Multi-point lock"
   },
   "porte-blindee": {
    "fr": "Porte blindée",
    "nl": "Veiligheidsdeur",
    "en": "Security door"
   },
   "apres-effraction": {
    "fr": "Remise en état après effraction",
    "nl": "Herstel na inbraak",
    "en": "Repair after a break-in"
   }
  },
  "questions": {
   "fermeture": {
    "label": {
     "fr": "La porte est",
     "nl": "De deur is",
     "en": "The door is"
    },
    "options": {
     "claquee": {
      "fr": "Claquée, pas fermée à clé",
      "nl": "Dichtgevallen, niet op slot",
      "en": "Slammed shut, not locked"
     },
     "verrou": {
      "fr": "Fermée à clé",
      "nl": "Op slot",
      "en": "Locked"
     },
     "cle-cassee": {
      "fr": "Bloquée par une clé cassée",
      "nl": "Geblokkeerd door een gebroken sleutel",
      "en": "Jammed by a broken key"
     }
    }
   },
   "nombre": {
    "label": {
     "fr": "Serrures à changer",
     "nl": "Te vervangen sloten",
     "en": "Locks to change"
    },
    "options": {
     "1": {
      "fr": "Une",
      "nl": "Eén",
      "en": "One"
     },
     "2-3": {
      "fr": "2 ou 3",
      "nl": "2 of 3",
      "en": "2 or 3"
     },
     "gt3": {
      "fr": "Plus de 3",
      "nl": "Meer dan 3",
      "en": "More than 3"
     }
    }
   },
   "ferme": {
    "label": {
     "fr": "La porte ferme encore ?",
     "nl": "Gaat de deur nog dicht?",
     "en": "Does the door still close?"
    },
    "options": {
     "oui": {
      "fr": "Oui",
      "nl": "Ja",
      "en": "Yes"
     },
     "non": {
      "fr": "Non",
      "nl": "Nee",
      "en": "No"
     }
    }
   },
   "travail": {
    "label": {
     "fr": "À faire",
     "nl": "Te doen",
     "en": "To do"
    },
    "options": {
     "neuve": {
      "fr": "Poser une nouvelle porte",
      "nl": "Een nieuwe deur plaatsen",
      "en": "Fit a new door"
     },
     "renforcer": {
      "fr": "Renforcer la porte actuelle",
      "nl": "De huidige deur versterken",
      "en": "Strengthen the current door"
     }
    }
   },
   "porte": {
    "label": {
     "fr": "La porte",
     "nl": "De deur",
     "en": "The door"
    },
    "options": {
     "entree": {
      "fr": "Porte d’entrée de maison",
      "nl": "Voordeur van een woning",
      "en": "Front door of a house"
     },
     "appartement": {
      "fr": "Porte d’appartement",
      "nl": "Appartementsdeur",
      "en": "Apartment door"
     },
     "garage": {
      "fr": "Garage ou cave",
      "nl": "Garage of kelder",
      "en": "Garage or cellar"
     },
     "commerce": {
      "fr": "Commerce ou bureau",
      "nl": "Winkel of kantoor",
      "en": "Shop or office"
     }
    }
   },
   "serrure": {
    "label": {
     "fr": "La serrure",
     "nl": "Het slot",
     "en": "The lock"
    },
    "options": {
     "simple": {
      "fr": "Un seul point",
      "nl": "Eén punt",
      "en": "Single point"
     },
     "multi": {
      "fr": "3 points ou plus, porte blindée",
      "nl": "3 punten of meer, veiligheidsdeur",
      "en": "3 points or more, security door"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Au plus vite",
    "nl": "Zo snel mogelijk",
    "en": "As soon as possible"
   }
  },
  "photo": {
   "fr": "la serrure de face, la tranche de la porte ouverte si possible, les dégâts.",
   "nl": "het slot langs voren, de zijkant van de open deur als het kan, de schade.",
   "en": "the lock from the front, the edge of the open door if possible, the damage."
  }
 },
 "plomberie": {
  "services": {
   "fuite": {
    "fr": "Fuite d’eau",
    "nl": "Waterlek",
    "en": "Water leak"
   },
   "debouchage": {
    "fr": "Débouchage (WC, évier, égout)",
    "nl": "Ontstopping (wc, gootsteen, riool)",
    "en": "Unblocking (toilet, sink, sewer)"
   },
   "chauffe-eau": {
    "fr": "Chauffe-eau ou boiler",
    "nl": "Boiler of geiser",
    "en": "Water heater"
   },
   "sanitaire": {
    "fr": "WC, lavabo, douche à poser",
    "nl": "Wc, lavabo, douche plaatsen",
    "en": "Toilet, basin or shower to fit"
   },
   "salle-de-bain": {
    "fr": "Salle de bain à rénover",
    "nl": "Badkamer renoveren",
    "en": "Bathroom renovation"
   },
   "canalisation": {
    "fr": "Canalisations à remplacer",
    "nl": "Leidingen vervangen",
    "en": "Pipes to replace"
   }
  },
  "questions": {
   "origine": {
    "label": {
     "fr": "L’eau vient",
     "nl": "Het water komt",
     "en": "The water comes"
    },
    "options": {
     "visible": {
      "fr": "D’un tuyau ou d’un robinet visible",
      "nl": "Uit een zichtbare leiding of kraan",
      "en": "From a visible pipe or tap"
     },
     "cache": {
      "fr": "D’un mur, d’un sol ou d’un plafond",
      "nl": "Uit een muur, vloer of plafond",
      "en": "From a wall, floor or ceiling"
     },
     "appareil": {
      "fr": "D’un WC, d’un boiler ou d’une machine",
      "nl": "Uit een wc, boiler of toestel",
      "en": "From a toilet, water heater or appliance"
     }
    }
   },
   "coupee": {
    "label": {
     "fr": "L’eau est coupée ?",
     "nl": "Is het water afgesloten?",
     "en": "Is the water turned off?"
    },
    "options": {
     "oui": {
      "fr": "Oui",
      "nl": "Ja",
      "en": "Yes"
     },
     "non": {
      "fr": "Non",
      "nl": "Nee",
      "en": "No"
     },
     "introuvable": {
      "fr": "Je ne trouve pas le robinet",
      "nl": "Ik vind de kraan niet",
      "en": "I can’t find the valve"
     }
    }
   },
   "bouchon": {
    "label": {
     "fr": "C’est bouché",
     "nl": "Verstopt is",
     "en": "What is blocked"
    },
    "options": {
     "wc": {
      "fr": "Le WC",
      "nl": "De wc",
      "en": "The toilet"
     },
     "evier": {
      "fr": "L’évier ou le lavabo",
      "nl": "De gootsteen of wastafel",
      "en": "The sink or basin"
     },
     "douche": {
      "fr": "La douche ou le bain",
      "nl": "De douche of het bad",
      "en": "The shower or bath"
     },
     "egout": {
      "fr": "Plusieurs évacuations ou l’égout",
      "nl": "Meerdere afvoeren of de riool",
      "en": "Several drains or the sewer"
     }
    }
   },
   "etat": {
    "label": {
     "fr": "Le chauffe-eau",
     "nl": "De boiler",
     "en": "The water heater"
    },
    "options": {
     "panne": {
      "fr": "Plus d’eau chaude",
      "nl": "Geen warm water meer",
      "en": "No hot water"
     },
     "fuit": {
      "fr": "Il fuit",
      "nl": "Hij lekt",
      "en": "It leaks"
     },
     "remplacer": {
      "fr": "À remplacer ou à poser",
      "nl": "Te vervangen of te plaatsen",
      "en": "To replace or fit"
     }
    }
   },
   "energie": {
    "label": {
     "fr": "Il marche",
     "nl": "Hij werkt op",
     "en": "It runs on"
    },
    "options": {
     "electrique": {
      "fr": "À l’électricité",
      "nl": "Elektriciteit",
      "en": "Electricity"
     },
     "gaz": {
      "fr": "Au gaz",
      "nl": "Gas",
      "en": "Gas"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "appareils": {
    "label": {
     "fr": "Appareils à poser",
     "nl": "Te plaatsen toestellen",
     "en": "Fixtures to fit"
    },
    "options": {
     "1": {
      "fr": "Un",
      "nl": "Eén",
      "en": "One"
     },
     "2-3": {
      "fr": "2 ou 3",
      "nl": "2 of 3",
      "en": "2 or 3"
     },
     "gt3": {
      "fr": "Plus de 3",
      "nl": "Meer dan 3",
      "en": "More than 3"
     }
    }
   },
   "pose": {
    "label": {
     "fr": "L’emplacement",
     "nl": "De plaats",
     "en": "The position"
    },
    "options": {
     "meme": {
      "fr": "À la place de l’ancien",
      "nl": "In de plaats van het oude",
      "en": "Replacing the old one"
     },
     "nouveau": {
      "fr": "Nouvel endroit, tuyaux à amener",
      "nl": "Nieuwe plaats, leidingen te trekken",
      "en": "New spot, pipes to run"
     }
    }
   },
   "ampleur": {
    "label": {
     "fr": "Les travaux",
     "nl": "De werken",
     "en": "The works"
    },
    "options": {
     "complete": {
      "fr": "Tout refaire",
      "nl": "Alles vernieuwen",
      "en": "Redo everything"
     },
     "partielle": {
      "fr": "Une partie seulement",
      "nl": "Slechts een deel",
      "en": "Only part of it"
     },
     "neuve": {
      "fr": "Créer une salle de bain",
      "nl": "Een badkamer maken",
      "en": "Create a bathroom"
     }
    }
   },
   "surface": {
    "label": {
     "fr": "Surface de la pièce",
     "nl": "Oppervlakte van de kamer",
     "en": "Size of the room"
    },
    "options": {
     "lt4": {
      "fr": "Moins de 4 m²",
      "nl": "Minder dan 4 m²",
      "en": "Under 4 m²"
     },
     "4-8": {
      "fr": "4 à 8 m²",
      "nl": "4 tot 8 m²",
      "en": "4 to 8 m²"
     },
     "gt8": {
      "fr": "Plus de 8 m²",
      "nl": "Meer dan 8 m²",
      "en": "Over 8 m²"
     }
    }
   },
   "etendue": {
    "label": {
     "fr": "À remplacer",
     "nl": "Te vervangen",
     "en": "To replace"
    },
    "options": {
     "troncon": {
      "fr": "Un tronçon",
      "nl": "Een stuk",
      "en": "One section"
     },
     "logement": {
      "fr": "Tout le logement",
      "nl": "De hele woning",
      "en": "The whole home"
     },
     "immeuble": {
      "fr": "Une colonne d’immeuble",
      "nl": "Een standleiding van een gebouw",
      "en": "A building’s riser"
     }
    }
   },
   "matiere": {
    "label": {
     "fr": "Tuyaux actuels",
     "nl": "Huidige leidingen",
     "en": "Current pipes"
    },
    "options": {
     "plomb": {
      "fr": "Plomb",
      "nl": "Lood",
      "en": "Lead"
     },
     "acier": {
      "fr": "Acier",
      "nl": "Staal",
      "en": "Steel"
     },
     "cuivre": {
      "fr": "Cuivre ou plastique",
      "nl": "Koper of kunststof",
      "en": "Copper or plastic"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "lieu": {
    "label": {
     "fr": "Le logement",
     "nl": "De woning",
     "en": "The place"
    },
    "options": {
     "maison": {
      "fr": "Maison",
      "nl": "Woning",
      "en": "House"
     },
     "appartement": {
      "fr": "Appartement",
      "nl": "Appartement",
      "en": "Apartment"
     },
     "commerce": {
      "fr": "Commerce, bureau ou immeuble",
      "nl": "Winkel, kantoor of gebouw",
      "en": "Shop, office or building"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Au plus vite",
    "nl": "Zo snel mogelijk",
    "en": "As soon as possible"
   }
  },
  "photo": {
   "fr": "l’endroit qui fuit ou l’appareil de près, puis la pièce autour.",
   "nl": "de plek van het lek of het toestel van dichtbij, daarna de kamer errond.",
   "en": "the leak or the appliance up close, then the room around it."
  }
 },
 "electricite": {
  "services": {
   "panne": {
    "fr": "Panne de courant",
    "nl": "Stroomstoring",
    "en": "Power failure"
   },
   "tableau": {
    "fr": "Tableau électrique",
    "nl": "Zekeringkast",
    "en": "Fuse box"
   },
   "prises": {
    "fr": "Prises, interrupteurs, éclairage",
    "nl": "Stopcontacten, schakelaars, verlichting",
    "en": "Sockets, switches, lighting"
   },
   "conformite": {
    "fr": "Mise en conformité",
    "nl": "In orde brengen voor de keuring",
    "en": "Bringing up to standard"
   },
   "renovation": {
    "fr": "Installation complète (rénovation)",
    "nl": "Volledige installatie (renovatie)",
    "en": "Full rewiring"
   },
   "domotique": {
    "fr": "Domotique",
    "nl": "Domotica",
    "en": "Home automation"
   },
   "illuminations": {
    "fr": "Illuminations de Noël : pose et dépose",
    "nl": "Kerstverlichting: plaatsen en weghalen",
    "en": "Christmas lights: put up and take down"
   }
  },
  "questions": {
   "coupure": {
    "label": {
     "fr": "Le courant est coupé",
     "nl": "De stroom is weg",
     "en": "The power is out"
    },
    "options": {
     "tout": {
      "fr": "Partout chez moi",
      "nl": "In de hele woning",
      "en": "Everywhere in the home"
     },
     "partie": {
      "fr": "Dans une partie",
      "nl": "In een deel",
      "en": "In part of it"
     },
     "saute": {
      "fr": "Quand j’allume un appareil",
      "nl": "Als ik een toestel aanzet",
      "en": "When I switch something on"
     }
    }
   },
   "raison": {
    "label": {
     "fr": "Pourquoi le changer",
     "nl": "Waarom vervangen",
     "en": "Why change it"
    },
    "options": {
     "ancien": {
      "fr": "Il est ancien",
      "nl": "Hij is oud",
      "en": "It is old"
     },
     "circuits": {
      "fr": "Ajouter des circuits",
      "nl": "Kringen bijplaatsen",
      "en": "Add circuits"
     },
     "controle": {
      "fr": "Remarque du contrôle électrique",
      "nl": "Opmerking van de keuring",
      "en": "Flagged by the inspection"
     }
    }
   },
   "points": {
    "label": {
     "fr": "Points à ajouter ou changer",
     "nl": "Punten bij te plaatsen of te vervangen",
     "en": "Points to add or change"
    },
    "options": {
     "1-3": {
      "fr": "1 à 3",
      "nl": "1 tot 3",
      "en": "1 to 3"
     },
     "4-10": {
      "fr": "4 à 10",
      "nl": "4 tot 10",
      "en": "4 to 10"
     },
     "gt10": {
      "fr": "Plus de 10",
      "nl": "Meer dan 10",
      "en": "Over 10"
     }
    }
   },
   "cables": {
    "label": {
     "fr": "Les câbles",
     "nl": "De kabels",
     "en": "The cables"
    },
    "options": {
     "encastres": {
      "fr": "Cachés dans les murs",
      "nl": "Weggewerkt in de muren",
      "en": "Hidden in the walls"
     },
     "apparents": {
      "fr": "Apparents, c’est bien aussi",
      "nl": "Zichtbaar mag ook",
      "en": "Surface-mounted is fine"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "controle": {
    "label": {
     "fr": "Le contrôle électrique",
     "nl": "De elektrische keuring",
     "en": "The electrical inspection"
    },
    "options": {
     "refuse": {
      "fr": "Fait, non conforme",
      "nl": "Gebeurd, niet conform",
      "en": "Done, failed"
     },
     "a-faire": {
      "fr": "Pas encore fait",
      "nl": "Nog niet gebeurd",
      "en": "Not done yet"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "cadre": {
    "label": {
     "fr": "C’est pour",
     "nl": "Het is voor",
     "en": "It is for"
    },
    "options": {
     "vente": {
      "fr": "Vendre le bien",
      "nl": "De verkoop van het pand",
      "en": "Selling the property"
     },
     "achat": {
      "fr": "Un bien que je viens d’acheter",
      "nl": "Een pand dat ik net kocht",
      "en": "A property I just bought"
     },
     "autre": {
      "fr": "Louer, assurer ou autre",
      "nl": "Verhuur, verzekering of andere",
      "en": "Letting, insurance or other"
     }
    }
   },
   "surface": {
    "label": {
     "fr": "Surface du logement",
     "nl": "Oppervlakte van de woning",
     "en": "Size of the home"
    },
    "options": {
     "lt80": {
      "fr": "Moins de 80 m²",
      "nl": "Minder dan 80 m²",
      "en": "Under 80 m²"
     },
     "80-150": {
      "fr": "80 à 150 m²",
      "nl": "80 tot 150 m²",
      "en": "80 to 150 m²"
     },
     "gt150": {
      "fr": "Plus de 150 m²",
      "nl": "Meer dan 150 m²",
      "en": "Over 150 m²"
     }
    }
   },
   "chantier": {
    "label": {
     "fr": "Le logement est",
     "nl": "De woning is",
     "en": "The home is"
    },
    "options": {
     "vide": {
      "fr": "Vide ou en travaux",
      "nl": "Leeg of in verbouwing",
      "en": "Empty or being renovated"
     },
     "habite": {
      "fr": "Habité",
      "nl": "Bewoond",
      "en": "Lived in"
     }
    }
   },
   "support": {
    "label": {
     "fr": "À décorer",
     "nl": "Te versieren",
     "en": "To decorate"
    },
    "options": {
     "facade": {
      "fr": "Une façade ou un toit",
      "nl": "Een gevel of dak",
      "en": "A façade or roof"
     },
     "arbres": {
      "fr": "Des arbres ou un jardin",
      "nl": "Bomen of een tuin",
      "en": "Trees or a garden"
     },
     "vitrine": {
      "fr": "Une vitrine ou un commerce",
      "nl": "Een etalage of winkel",
      "en": "A shop window"
     }
    }
   },
   "fournies": {
    "label": {
     "fr": "Les guirlandes",
     "nl": "De lichtjes",
     "en": "The lights"
    },
    "options": {
     "oui": {
      "fr": "Je les ai déjà",
      "nl": "Heb ik al",
      "en": "I already have them"
     },
     "non": {
      "fr": "À fournir",
      "nl": "Mee te leveren",
      "en": "To be supplied"
     }
    }
   },
   "batiment": {
    "label": {
     "fr": "Le bâtiment",
     "nl": "Het gebouw",
     "en": "The building"
    },
    "options": {
     "maison": {
      "fr": "Maison",
      "nl": "Woning",
      "en": "House"
     },
     "appartement": {
      "fr": "Appartement",
      "nl": "Appartement",
      "en": "Apartment"
     },
     "pro": {
      "fr": "Commerce ou bureau",
      "nl": "Winkel of kantoor",
      "en": "Shop or office"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Au plus vite",
    "nl": "Zo snel mogelijk",
    "en": "As soon as possible"
   }
  },
  "photo": {
   "fr": "le tableau électrique ouvert, le compteur, le rapport de contrôle sans le nom ni l’adresse.",
   "nl": "de open zekeringkast, de meter, het keuringsverslag zonder naam of adres.",
   "en": "the open fuse box, the meter, the inspection report without name or address."
  }
 },
 "chauffagiste": {
  "services": {
   "panne": {
    "fr": "Chaudière en panne",
    "nl": "Ketel in panne",
    "en": "Boiler breakdown"
   },
   "entretien": {
    "fr": "Entretien de chaudière",
    "nl": "Onderhoud van de ketel",
    "en": "Boiler servicing"
   },
   "remplacement": {
    "fr": "Remplacer la chaudière",
    "nl": "Ketel vervangen",
    "en": "Boiler replacement"
   },
   "radiateurs": {
    "fr": "Radiateurs, purge, vannes",
    "nl": "Radiatoren, ontluchten, kranen",
    "en": "Radiators, bleeding, valves"
   },
   "conversion": {
    "fr": "Passer du mazout au gaz",
    "nl": "Van stookolie naar gas",
    "en": "Switch from oil to gas"
   }
  },
  "questions": {
   "symptome": {
    "label": {
     "fr": "Ce qui ne marche plus",
     "nl": "Wat werkt niet meer",
     "en": "What has stopped working"
    },
    "options": {
     "tout": {
      "fr": "Ni chauffage ni eau chaude",
      "nl": "Geen verwarming en geen warm water",
      "en": "No heating and no hot water"
     },
     "chauffage": {
      "fr": "Le chauffage seulement",
      "nl": "Enkel de verwarming",
      "en": "Heating only"
     },
     "eau": {
      "fr": "L’eau chaude seulement",
      "nl": "Enkel het warm water",
      "en": "Hot water only"
     },
     "fuite": {
      "fr": "Fuite, bruit ou pression qui tombe",
      "nl": "Lek, lawaai of druk die zakt",
      "en": "Leak, noise or pressure drop"
     }
    }
   },
   "energie": {
    "label": {
     "fr": "La chaudière",
     "nl": "De ketel",
     "en": "The boiler"
    },
    "options": {
     "gaz": {
      "fr": "Gaz",
      "nl": "Gas",
      "en": "Gas"
     },
     "mazout": {
      "fr": "Mazout",
      "nl": "Stookolie",
      "en": "Heating oil"
     },
     "autre": {
      "fr": "Pellets ou autre",
      "nl": "Pellets of andere",
      "en": "Pellets or other"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "age": {
    "label": {
     "fr": "Son âge",
     "nl": "De leeftijd",
     "en": "Its age"
    },
    "options": {
     "lt10": {
      "fr": "Moins de 10 ans",
      "nl": "Jonger dan 10 jaar",
      "en": "Under 10 years"
     },
     "10-20": {
      "fr": "10 à 20 ans",
      "nl": "10 tot 20 jaar",
      "en": "10 to 20 years"
     },
     "gt20": {
      "fr": "Plus de 20 ans",
      "nl": "Ouder dan 20 jaar",
      "en": "Over 20 years"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "travail": {
    "label": {
     "fr": "À faire",
     "nl": "Te doen",
     "en": "To do"
    },
    "options": {
     "purge": {
      "fr": "Purger ou équilibrer",
      "nl": "Ontluchten of inregelen",
      "en": "Bleed or balance"
     },
     "vanne": {
      "fr": "Changer des vannes",
      "nl": "Kranen vervangen",
      "en": "Change valves"
     },
     "poser": {
      "fr": "Poser ou remplacer un radiateur",
      "nl": "Een radiator plaatsen of vervangen",
      "en": "Fit or replace a radiator"
     }
    }
   },
   "nombre": {
    "label": {
     "fr": "Radiateurs concernés",
     "nl": "Aantal radiatoren",
     "en": "Radiators involved"
    },
    "options": {
     "1-3": {
      "fr": "1 à 3",
      "nl": "1 tot 3",
      "en": "1 to 3"
     },
     "4-8": {
      "fr": "4 à 8",
      "nl": "4 tot 8",
      "en": "4 to 8"
     },
     "gt8": {
      "fr": "Plus de 8",
      "nl": "Meer dan 8",
      "en": "Over 8"
     }
    }
   },
   "arrivee-gaz": {
    "label": {
     "fr": "Le gaz arrive",
     "nl": "Het gas komt",
     "en": "The gas supply reaches"
    },
    "options": {
     "logement": {
      "fr": "Déjà dans le logement",
      "nl": "Al tot in de woning",
      "en": "The home already"
     },
     "rue": {
      "fr": "Dans la rue seulement",
      "nl": "Enkel tot in de straat",
      "en": "The street only"
     },
     "inconnu": {
      "fr": "Je ne sais pas",
      "nl": "Weet ik niet",
      "en": "Not sure"
     }
    }
   },
   "eau-chaude": {
    "label": {
     "fr": "Elle fait aussi l’eau chaude ?",
     "nl": "Maakt ze ook warm water?",
     "en": "Does it also heat the water?"
    },
    "options": {
     "oui": {
      "fr": "Oui",
      "nl": "Ja",
      "en": "Yes"
     },
     "non": {
      "fr": "Non",
      "nl": "Nee",
      "en": "No"
     }
    }
   },
   "batiment": {
    "label": {
     "fr": "Le bâtiment",
     "nl": "Het gebouw",
     "en": "The building"
    },
    "options": {
     "maison": {
      "fr": "Maison",
      "nl": "Woning",
      "en": "House"
     },
     "appartement": {
      "fr": "Appartement",
      "nl": "Appartement",
      "en": "Apartment"
     },
     "immeuble": {
      "fr": "Chaudière d’immeuble ou de commerce",
      "nl": "Ketel van een gebouw of winkel",
      "en": "Boiler of a building or shop"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Au plus vite",
    "nl": "Zo snel mogelijk",
    "en": "As soon as possible"
   }
  },
  "photo": {
   "fr": "la plaque de la chaudière (marque et modèle), l’écran avec le code d’erreur, les tuyaux autour.",
   "nl": "de kenplaat van de ketel (merk en model), het scherm met de foutcode, de leidingen errond.",
   "en": "the boiler’s nameplate (make and model), the screen with the error code, the pipes around it."
  }
 },
 "demenagement": {
  "services": {
   "complet": {
    "fr": "Déménagement complet",
    "nl": "Volledige verhuizing",
    "en": "Full move"
   },
   "transport": {
    "fr": "Transport seul",
    "nl": "Enkel transport",
    "en": "Transport only"
   },
   "monte-meubles": {
    "fr": "Lift ou monte-meubles",
    "nl": "Verhuislift",
    "en": "Furniture lift"
   },
   "emballage": {
    "fr": "Emballage et cartons",
    "nl": "Inpakken en dozen",
    "en": "Packing and boxes"
   },
   "garde-meubles": {
    "fr": "Garde-meubles",
    "nl": "Opslag",
    "en": "Storage"
   },
   "bureaux": {
    "fr": "Bureaux ou commerce",
    "nl": "Kantoor of winkel",
    "en": "Office or shop"
   }
  },
  "questions": {
   "volume": {
    "label": {
     "fr": "Ce qu’il y a à déménager",
     "nl": "Wat er verhuisd moet worden",
     "en": "What needs moving"
    },
    "options": {
     "meubles": {
      "fr": "Quelques meubles",
      "nl": "Enkele meubels",
      "en": "A few pieces of furniture"
     },
     "studio": {
      "fr": "Studio ou 1 chambre",
      "nl": "Studio of 1 slaapkamer",
      "en": "Studio or 1 bedroom"
     },
     "2-3-ch": {
      "fr": "2 ou 3 chambres",
      "nl": "2 of 3 slaapkamers",
      "en": "2 or 3 bedrooms"
     },
     "maison": {
      "fr": "Maison complète",
      "nl": "Volledige woning",
      "en": "Whole house"
     }
    }
   },
   "postes": {
    "label": {
     "fr": "Postes de travail",
     "nl": "Werkplekken",
     "en": "Workstations"
    },
    "options": {
     "lt10": {
      "fr": "Moins de 10",
      "nl": "Minder dan 10",
      "en": "Under 10"
     },
     "10-50": {
      "fr": "10 à 50",
      "nl": "10 tot 50",
      "en": "10 to 50"
     },
     "gt50": {
      "fr": "Plus de 50",
      "nl": "Meer dan 50",
      "en": "Over 50"
     }
    }
   },
   "depart": {
    "label": {
     "fr": "Au départ",
     "nl": "Bij vertrek",
     "en": "Moving out of"
    },
    "options": {
     "rez": {
      "fr": "Maison ou rez-de-chaussée",
      "nl": "Huis of gelijkvloers",
      "en": "House or ground floor"
     },
     "ascenseur": {
      "fr": "Étage avec ascenseur",
      "nl": "Verdieping met lift",
      "en": "Upper floor with a lift"
     },
     "escalier": {
      "fr": "Étage sans ascenseur",
      "nl": "Verdieping zonder lift",
      "en": "Upper floor, no lift"
     }
    }
   },
   "arrivee": {
    "label": {
     "fr": "À l’arrivée",
     "nl": "Bij aankomst",
     "en": "Moving into"
    },
    "options": {
     "rez": {
      "fr": "Maison ou rez-de-chaussée",
      "nl": "Huis of gelijkvloers",
      "en": "House or ground floor"
     },
     "ascenseur": {
      "fr": "Étage avec ascenseur",
      "nl": "Verdieping met lift",
      "en": "Upper floor with a lift"
     },
     "escalier": {
      "fr": "Étage sans ascenseur",
      "nl": "Verdieping zonder lift",
      "en": "Upper floor, no lift"
     }
    }
   },
   "distance": {
    "label": {
     "fr": "La distance",
     "nl": "De afstand",
     "en": "The distance"
    },
    "options": {
     "ville": {
      "fr": "Même ville",
      "nl": "Zelfde stad",
      "en": "Same town"
     },
     "region": {
      "fr": "Même région",
      "nl": "Zelfde regio",
      "en": "Same region"
     },
     "pays": {
      "fr": "Ailleurs dans le pays",
      "nl": "Elders in het land",
      "en": "Elsewhere in the country"
     },
     "etranger": {
      "fr": "À l’étranger",
      "nl": "Naar het buitenland",
      "en": "Abroad"
     }
    }
   },
   "etage": {
    "label": {
     "fr": "Étage à atteindre",
     "nl": "Te bereiken verdieping",
     "en": "Floor to reach"
    },
    "options": {
     "1-3": {
      "fr": "1er au 3e",
      "nl": "1e tot 3e",
      "en": "1st to 3rd"
     },
     "4-6": {
      "fr": "4e au 6e",
      "nl": "4e tot 6e",
      "en": "4th to 6th"
     },
     "gt6": {
      "fr": "Plus haut",
      "nl": "Hoger",
      "en": "Higher"
     }
    }
   },
   "duree": {
    "label": {
     "fr": "Durée",
     "nl": "Duur",
     "en": "How long"
    },
    "options": {
     "lt1": {
      "fr": "Moins d’un mois",
      "nl": "Minder dan een maand",
      "en": "Under a month"
     },
     "1-6": {
      "fr": "1 à 6 mois",
      "nl": "1 tot 6 maanden",
      "en": "1 to 6 months"
     },
     "gt6": {
      "fr": "Plus de 6 mois",
      "nl": "Meer dan 6 maanden",
      "en": "Over 6 months"
     }
    }
   }
  },
  "timings": {
   "urgent": {
    "fr": "Dans les 2 semaines",
    "nl": "Binnen 2 weken",
    "en": "Within 2 weeks"
   },
   "later": {
    "fr": "Pas encore fixée",
    "nl": "Nog niet vast",
    "en": "Not set yet"
   }
  },
  "photo": {
   "fr": "chaque pièce à vider, les meubles les plus lourds, l’escalier et l’entrée.",
   "nl": "elke kamer die leeg moet, de zwaarste meubels, de trap en de ingang.",
   "en": "each room to empty, the heaviest furniture, the stairs and the entrance."
  }
 }
}
