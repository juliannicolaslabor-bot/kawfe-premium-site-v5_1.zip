window.SITE_CONFIG = {
  "brand_name": "Kawfe Premium",
  "tagline": "Coupe à domicile • Saint-Ouen-l’Aumône",
  "accent": "#7C5CFF",
  "whatsapp_number_e164": "+33662072950",
  "whatsapp_prefill_template": "Bonjour, je souhaite réserver : {service}.\nAdresse : {address}\nDate : {date}\nHeure : {time}\nDistance approx : {distance} km\n",
  "phone_display": "06 62 07 29 50",
  "service_area": {
    "city": "Saint-Ouen-l’Aumône",
    "center": {
      "lat": 49.045,
      "lng": 2.113
    },
    "radii_km": [
      10,
      15,
      20,
      25
    ],
    "free_radius_km": 10,
    "extra_fee_eur": 10,
    "extra_step_km": 5
  },
  "availability": {
    "slot_minutes": 30,
    "days_ahead": 21,
    "work_hours": {
      "mon": [
        "10:00",
        "20:00"
      ],
      "tue": [
        "10:00",
        "20:00"
      ],
      "wed": [
        "10:00",
        "20:00"
      ],
      "thu": [
        "10:00",
        "20:00"
      ],
      "fri": [
        "10:00",
        "22:00"
      ],
      "sat": [
        "10:00",
        "22:00"
      ],
      "sun": null
    },
    "blocked_dates": [
      "2025-12-25"
    ],
    "blocked_slots": [
      {
        "date": "2025-12-16",
        "time": "18:00"
      },
      {
        "date": "2025-12-16",
        "time": "18:30"
      }
    ]
  },
  "carousel": {
    "title": "Réalisations",
    "images": [
      {
        "src": "./assets/images/cut1.jpeg",
        "alt": "Dégradé"
      },
      {
        "src": "./assets/images/cut2.jpeg",
        "alt": "Dégradé bouclé"
      },
      {
        "src": "./assets/images/cut3.jpeg",
        "alt": "Dégradé net"
      },
      {
        "src": "./assets/images/cut4.jpeg",
        "alt": "Dégradé + styling"
      }
    ]
  },
  "services": [
    {
      "id": "svc1",
      "name": "Coupe tondeuse simple (avec ou sans barbe)",
      "duration_min": 45,
      "price_eur": 50,
      "desc": "Dégradé propre + finitions nettes. Un rendu clean et précis, rapide et premium.",
      "payment_link": "#",
      "gradient": [
        "#7C5CFF",
        "#3A1CFF"
      ]
    },
    {
      "id": "svc2",
      "name": "Coupe tondeuse + ciseaux",
      "duration_min": 60,
      "price_eur": 65,
      "desc": "Tondeuse + travail aux ciseaux : texture, volume et détails. Le meilleur choix pour un style premium.",
      "payment_link": "#",
      "gradient": [
        "#9B5CFF",
        "#7C5CFF"
      ]
    },
    {
      "id": "svc3",
      "name": "Barbe",
      "duration_min": 30,
      "price_eur": 35,
      "desc": "Traçage précis, contours propres, finition soignée. Une barbe nette qui change le visage.",
      "payment_link": "#",
      "gradient": [
        "#5C7CFF",
        "#7C5CFF"
      ]
    },
    {
      "id": "svc4",
      "name": "Coupe transformation (sur devis)",
      "duration_min": 90,
      "price_eur": null,
      "is_quote": true,
      "desc": "Changement de look complet. On valide le style ensemble et je te fais un devis rapide sur WhatsApp.",
      "payment_link": "#",
      "gradient": [
        "#3A1CFF",
        "#1A1038"
      ]
    }
  ],
  "reviews": [
    {
      "name": "Yanis B.",
      "rating": 5,
      "text": "Dégradé hyper net, exactement ce que je voulais. Service premium."
    },
    {
      "name": "Mehdi K.",
      "rating": 5,
      "text": "Ponctuel, matériel propre, finitions au top. Je recommande fort."
    },
    {
      "name": "Sofiane M.",
      "rating": 5,
      "text": "Coupe + barbe impeccable. Le rendu est encore mieux qu’au salon."
    }
  ]
};
