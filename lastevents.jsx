import React, { useMemo, useState, useEffect } from "react";
import {
  BadgePercent,
  CalendarDays,
  MapPin,
  Search,
  Ticket,
  UserPlus,
  Plus,
  Percent,
  CreditCard,
  BarChart2,
  LogIn,
  LogOut,
  X,
  Camera,
} from "lucide-react";

/**
 * Lastevents.com – Prototype Web Fonctionnel (Single-file React)
 *
 * ✅ Inclus
 * - Accueil, Liste filtrable, Fiche évènement, Checkout, Ticket
 * - Espace Organisateur (mock CRUD)
 * - Onglets Musiciens & Photo (annuaire + recherche)
 * - Modal de contact (API e‑mail + fallback mailto)
 * - Helpers pricing (commissions & frais)
 * - ✅ Hooks d'intégration **Stripe Checkout** & **NextAuth** (redirections prêtes)
 * - TestSuite intégrée (helpers & email)
 */

// --- Config / constantes ---
const CATEGORIES = [
  { id: "concert", label: "Concerts" },
  { id: "mariage", label: "Mariages" },
  { id: "anniversaire", label: "Anniversaires" },
  { id: "festival", label: "Festivals" },
  { id: "business", label: "Business" },
];

const euro = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
const dateFmt = (d) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(d));

// Modèle économique (paramétrable)
const PLATFORM_COMMISSION = 0.12; // 12% organisateur -> plateforme
const USER_SERVICE_FEE = 0.03; // 3% côté acheteur (min 0,50€)

// --- Données démo: évènements ---
function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(20, 0, 0, 0);
  return d.toISOString();
}

const initialEvents = [
  {
    id: "ev1",
    title: "DJ Set Rooftop – Paris",
    city: "Paris",
    country: "FR",
    date: addDays(1),
    cover:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1600&auto=format&fit=crop",
    category: "concert",
    basePrice: 45,
    discountPct: 30,
    remaining: 27,
    venue: "Le Ciel Ouvert",
    description:
      "Une soirée électro à ciel ouvert avec des DJs locaux et internationaux. Offre dernière minute avec -30%.",
  },
  {
    id: "ev2",
    title: "Pack Mariage – Photographe 4h",
    city: "Lyon",
    country: "FR",
    date: addDays(7),
    cover:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1600&auto=format&fit=crop",
    category: "mariage",
    basePrice: 600,
    discountPct: 20,
    remaining: 5,
    venue: "Prestataire mobile",
    description:
      "Photographe professionnel disponible en dernière minute (forfait 4h). Déplacement inclus sur Lyon métropole.",
  },
  {
    id: "ev3",
    title: "Festival Indie – Pass Jour",
    city: "Bruxelles",
    country: "BE",
    date: addDays(10),
    cover:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1600&auto=format&fit=crop",
    category: "festival",
    basePrice: 70,
    discountPct: 15,
    remaining: 112,
    venue: "Parc des Arts",
    description:
      "Une journée de découvertes musicales avec 20 artistes indépendants. Tarifs last minute en quantité limitée.",
  },
  {
    id: "ev4",
    title: "Salle & Traiteur – Anniversaire 40p",
    city: "Marseille",
    country: "FR",
    date: addDays(4),
    cover:
      "https://images.unsplash.com/photo-1464347744102-11db6282f854?q=80&w=1600&auto=format&fit=crop",
    category: "anniversaire",
    basePrice: 980,
    discountPct: 25,
    remaining: 2,
    venue: "La Verrière Bleue",
    description:
      "Pack clé en main: salle privatisée + menu traiteur pour 40 personnes. Parfait dernière minute.",
  },
  {
    id: "ev5",
    title: "Afterwork Business & Networking",
    city: "Paris",
    country: "FR",
    date: addDays(2),
    cover:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1600&auto=format&fit=crop",
    category: "business",
    basePrice: 25,
    discountPct: 40,
    remaining: 60,
    venue: "La Manufacture",
    description:
      "Rencontrez des professionnels de la tech & de l'événementiel autour d'un verre. -40% dernière minute.",
  },
];

// --- Données démo: annuaire musiciens ---
const initialMusicians = [
  {
    id: "mu1",
    name: "DJ Nova",
    email: "dj.nova@example.com",
    city: "Paris",
    country: "FR",
    photo:
      "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1200&auto=format&fit=crop",
    role: "DJ House/Tech",
    priceFrom: 300,
    rating: 4.8,
    tags: ["Club", "Mariage", "Afterwork"],
    bio: "DJ polyvalent disponible en dernière minute. Matériel et lights inclus sur demande.",
  },
  {
    id: "mu2",
    name: "Strings Duo",
    email: "strings.duo@example.com",
    city: "Lyon",
    country: "FR",
    photo:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",
    role: "Duo violon & alto",
    priceFrom: 450,
    rating: 4.7,
    tags: ["Cérémonie", "Cocktail", "Réception"],
    bio: "Ambiance élégante pour mariages et événements pro. Répertoire classique & pop.",
  },
  {
    id: "mu3",
    name: "Soul Vibes Band",
    email: "soulvibes@example.com",
    city: "Bruxelles",
    country: "BE",
    photo:
      "https://images.unsplash.com/photo-1511379938547-096f06d2f1f4?q=80&w=1200&auto=format&fit=crop",
    role: "Groupe soul/funk (4p)",
    priceFrom: 900,
    rating: 4.9,
    tags: ["Mariage", "Festival", "Corporate"],
    bio: "Set énergique avec chanteuse. Matériel sonorisation inclus.",
  },
];

// 📸 Annuaire Photographes / Vidéastes (prototype)
const initialPhotographers = [
  {
    id: "ph1",
    name: "Studio Lumière",
    email: "studio.lumiere@example.com",
    city: "Paris",
    country: "FR",
    photo:
      "https://images.unsplash.com/photo-1526178618503-3e20f3f6a5d5?q=80&w=1200&auto=format&fit=crop",
    role: "Photographe mariage & lifestyle",
    priceFrom: 500,
    rating: 4.9,
    tags: ["Mariage", "Lifestyle", "Reportage"],
    bio: "Couverture jour J, séance couple, livraison galerie HD. Déplacements IDF.",
  },
  {
    id: "ph2",
    name: "MotionCraft",
    email: "motioncraft@example.com",
    city: "Lyon",
    country: "FR",
    photo:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=1200&auto=format&fit=crop",
    role: "Vidéaste évènementiel",
    priceFrom: 650,
    rating: 4.7,
    tags: ["Aftermovie", "Corporate", "Festival"],
    bio: "Captation multi-cam + montage rapide. Livrable 48h.",
  },
  {
    id: "ph3",
    name: "Céline Portraits",
    email: "celine.portraits@example.com",
    city: "Bruxelles",
    country: "BE",
    photo:
      "https://images.unsplash.com/photo-1512100356356-de1b84283e18?q=80&w=1200&auto=format&fit=crop",
    role: "Photographe portrait & corporate",
    priceFrom: 300,
    rating: 4.8,
    tags: ["Portrait", "Team", "LinkedIn"],
    bio: "Studio mobile, fond et lumières inclus. Retouches pro.",
  },
];

// --- Helpers purs (testables) ---
function computePriceWithDiscount(basePrice, discountPct) {
  return basePrice * (1 - discountPct / 100);
}
function computeBuyerFees(subtotal) {
  return Math.max(0.5, subtotal * USER_SERVICE_FEE);
}
function computePayTotal(basePrice, discountPct, qty) {
  const subtotal = computePriceWithDiscount(basePrice, discountPct) * qty;
  return subtotal + computeBuyerFees(subtotal);
}
function computeOrganizerPayout(basePrice, discountPct, qty) {
  const subtotal = computePriceWithDiscount(basePrice, discountPct) * qty;
  return subtotal * (1 - PLATFORM_COMMISSION);
}

// --- Email helpers (purs & testables) ---
function buildEmailPayload(target, form) {
  const toAddress = target.email || "contact@lastevents.com";
  const to = `${target.name} <${toAddress}>`;
  const from = `${form.name} <${form.email}>`;
  const subject = `Demande de disponibilité – ${target.name} (${form.date || "date ?"}${form.city ? " • " + form.city : ""})`;
  const text = [
    `Bonjour ${target.name},`,
    "",
    form.message || "",
    "",
    `Ville: ${form.city || "-"}`,
    `Date: ${form.date || "-"}`,
    "",
    `— ${form.name}`,
    form.email,
  ].join("\n");
  return { to, from, subject, text };
}

async function sendEmailViaApi(target, form) {
  const payload = buildEmailPayload(target, form);
  try {
    const res = await fetch("/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return true;
  } catch (err) {
    // Fallback mailto si l'API n'est pas branchée
    const toAddress = target.email || "contact@lastevents.com";
    const mailto = `mailto:${encodeURIComponent(toAddress)}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.text)}`;
    window.location.href = mailto;
    return false; // on considère fallback lancé
  }
}

// --- Hooks d'intégration externes (Stripe & NextAuth) ---
function nextAuthSignIn() {
  // Redirection standard NextAuth
  try {
    window.location.href = "/api/auth/signin?callbackUrl=" + encodeURIComponent(window.location.href);
  } catch {}
}
function nextAuthSignOut() {
  try {
    window.location.href = "/api/auth/signout?callbackUrl=" + encodeURIComponent(window.location.origin);
  } catch {}
}
async function stripeCheckout(event, qty) {
  // Attendu côté serveur: route POST /api/create-checkout-session
  // Payload minimal: { eventId, title, unitAmount, quantity, currency, successUrl, cancelUrl }
  try {
    const unitAmount = Math.round(computePriceWithDiscount(event.basePrice, event.discountPct) * 100);
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: event.id,
        title: event.title,
        unitAmount,
        quantity: qty,
        currency: "EUR",
        successUrl: window.location.origin + "/success?ref=" + event.id,
        cancelUrl: window.location.href,
      }),
    });
    if (!res.ok) throw new Error("Stripe session error");
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url; // Redirect to Stripe Checkout
      return;
    }
    alert("Session Stripe créée mais pas d'URL. Vérifiez l'API.");
  } catch (e) {
    alert("Stripe non configuré. Démo locale uniquement.");
  }
}

// --- App ---
export default function App() {
  // Navigation
  const [route, setRoute] = useState("home");

  // Données évènements + état UI
  const [events, setEvents] = useState(initialEvents);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [city, setCity] = useState("");
  const [minDiscount, setMinDiscount] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [qty, setQty] = useState(1);

  // Auth mock (remplacée en prod par NextAuth côté serveur)
  const [user, setUser] = useState(null);

  // Catalogues prestataires
  const [musicians] = useState(initialMusicians);
  const [photographers] = useState(initialPhotographers);
  const [contactTarget, setContactTarget] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);

  const openContact = (target) => {
    setContactTarget(target);
    setContactOpen(true);
  };
  const closeContact = () => setContactOpen(false);

  const filtered = useMemo(() => {
    return events
      .filter((e) => (selectedCategory ? e.category === selectedCategory : true))
      .filter((e) => (city ? e.city.toLowerCase().includes(city.toLowerCase()) : true))
      .filter((e) => (minDiscount ? e.discountPct >= minDiscount : true))
      .filter((e) =>
        query
          ? [e.title, e.city, e.venue, e.description]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase())
          : true
      )
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [events, selectedCategory, city, minDiscount, query]);

  const goEvent = (e) => {
    setSelectedEvent(e);
    setQty(1);
    setRoute("event");
  };

  const priceWithDiscount = (e) => computePriceWithDiscount(e.basePrice, e.discountPct);
  const lineTotal = (e, q) => priceWithDiscount(e) * q;
  const buyerFees = (subtotal) => computeBuyerFees(subtotal);
  const payTotal = (e, q) => {
    const sub = lineTotal(e, q);
    return sub + buyerFees(sub);
  };
  const organizerPayout = (e, q) => {
    const sub = lineTotal(e, q);
    return sub * (1 - PLATFORM_COMMISSION);
  };

  const createEvent = (payload) => {
    const id = `ev${Math.random().toString(36).slice(2, 7)}`;
    const newEvent = {
      id,
      ...payload,
      date: new Date(payload.date).toISOString(),
    };
    setEvents((prev) => [newEvent, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        onHome={() => setRoute("home")}
        onPublish={() => setRoute("organizer")}
        onMusicians={() => setRoute("musicians")}
        onPhoto={() => setRoute("photo")}
        user={user}
        onLogin={() => {
          setUser({ name: "Alex" }); // mock
          nextAuthSignIn(); // redirection si NextAuth branché
        }}
        onLogout={() => {
          setUser(null); // mock
          nextAuthSignOut();
        }}
      />

      {route === "home" && (
        <Home
          query={query}
          setQuery={setQuery}
          setRoute={setRoute}
          onPickCategory={setSelectedCategory}
          lastMinute={events.filter((e) => e.discountPct >= 20).slice(0, 6)}
          onOpen={goEvent}
        />
      )}

      {route === "list" && (
        <List
          filtered={filtered}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          city={city}
          setCity={setCity}
          minDiscount={minDiscount}
          setMinDiscount={setMinDiscount}
          setRoute={setRoute}
          onOpen={goEvent}
        />
      )}

      {route === "event" && selectedEvent && (
        <EventPage
          e={selectedEvent}
          qty={qty}
          setQty={setQty}
          priceWithDiscount={priceWithDiscount}
          lineTotal={lineTotal}
          buyerFees={buyerFees}
          payTotal={payTotal}
          onBack={() => setRoute("list")}
          onCheckout={() => setRoute("checkout")}
        />
      )}

      {route === "checkout" && selectedEvent && (
        <Checkout
          e={selectedEvent}
          qty={qty}
          payTotal={payTotal}
          buyerFees={buyerFees}
          onConfirm={() => setRoute("ticket")}
          onBack={() => setRoute("event")}
        />
      )}

      {route === "ticket" && selectedEvent && (
        <TicketScreen e={selectedEvent} qty={qty} onHome={() => setRoute("home")} />
      )}

      {route === "organizer" && (
        <Organizer
          events={events}
          createEvent={createEvent}
          priceWithDiscount={priceWithDiscount}
          organizerPayout={organizerPayout}
          onOpen={goEvent}
        />
      )}

      {route === "musicians" && <Musicians musicians={musicians} onRequest={openContact} />}
      {route === "photo" && <Photographers photographers={photographers} onRequest={openContact} />}

      <TestSuite />
      <Footer />

      <ContactModal open={contactOpen} onClose={closeContact} target={contactTarget} />
    </div>
  );
}

function Header({ onHome, onPublish, onMusicians, onPhoto, user, onLogin, onLogout }) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
        <div onClick={onHome} className="cursor-pointer flex items-center gap-2">
          <BadgePercent className="h-6 w-6" />
          <span className="font-black tracking-tight">
            Lastevents<span className="text-orange-500">.com</span>
          </span>
        </div>
        <nav className="ml-auto flex items-center gap-2">
          <button onClick={onMusicians} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border">
            <UserPlus className="h-4 w-4" /> Musiciens
          </button>
          <button onClick={onPhoto} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border">
            <Camera className="h-4 w-4" /> Photo
          </button>
          <button
            onClick={onPublish}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white hover:scale-[1.01] transition"
          >
            <Plus className="h-4 w-4" /> Publier un événement
          </button>
          {user ? (
            <button onClick={onLogout} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border">
              <LogOut className="h-4 w-4" /> Se déconnecter
            </button>
          ) : (
            <button onClick={onLogin} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border">
              <LogIn className="h-4 w-4" /> Se connecter
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

function Home({ query, setQuery, setRoute, onPickCategory, lastMinute, onOpen }) {
  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-5 gap-6 items-center">
        <div className="lg:col-span-3 p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-700 text-white">
          <h1 className="text-3xl md:text-4xl font-black leading-tight">
            Ne ratez plus aucun moment — même à la dernière minute !
          </h1>
          <p className="mt-3 text-white/80">
            Réservez un événement, un prestataire mariage, un pack anniversaire ou un pass festival… près de chez vous.
          </p>

          <div className="mt-5 flex gap-2 bg-white rounded-2xl p-2 text-slate-900">
            <div className="flex items-center px-3 gap-2 flex-1">
              <Search className="h-5 w-5" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ville, type d’événement, date…"
                className="w-full outline-none py-2"
              />
            </div>
            <button onClick={() => setRoute("list")} className="px-4 py-2 rounded-xl bg-orange-500 text-white font-semibold">
              Chercher
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-2 gap-3">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                onPickCategory(c.id);
                setRoute("list");
              }}
              className="p-5 rounded-2xl bg-white border hover:shadow-md text-left"
            >
              <div className="text-sm text-slate-500">Catégorie</div>
              <div className="text-lg font-semibold">{c.label}</div>
            </button>
          ))}
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Offres de dernière minute</h2>
          <button onClick={() => setRoute("list")} className="text-slate-600 hover:text-slate-900">
            Tout voir →
          </button>
        </div>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {lastMinute.map((e) => (
            <EventCard key={e.id} e={e} onOpen={() => onOpen(e)} />
          ))}
        </div>
      </section>
    </main>
  );
}

function List({
  filtered,
  selectedCategory,
  setSelectedCategory,
  city,
  setCity,
  minDiscount,
  setMinDiscount,
  setRoute,
  onOpen,
}) {
  return (
    <main className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-4 gap-6">
      <aside className="lg:col-span-1 bg-white rounded-3xl border p-4 h-fit sticky top-20">
        <h3 className="font-semibold mb-3">Filtres</h3>
        <label className="block text-sm text-slate-600">Catégorie</label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full mt-1 mb-3 border rounded-xl p-2"
        >
          <option value="">Toutes</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <label className="block text-sm text-slate-600">Ville</label>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Ex: Paris"
          className="w-full mt-1 mb-3 border rounded-xl p-2"
        />

        <label className="block text-sm text-slate-600">Remise minimum</label>
        <input
          type="range"
          min={0}
          max={50}
          step={5}
          value={minDiscount}
          onChange={(e) => setMinDiscount(parseInt(e.target.value))}
          className="w-full"
        />
        <div className="text-sm mt-1">{minDiscount}% ou plus</div>
      </aside>

      <section className="lg:col-span-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Résultats</h2>
          <button onClick={() => setRoute("home")} className="text-slate-600 hover:text-slate-900">
            ← Retour
          </button>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((e) => (
            <EventCard key={e.id} e={e} onOpen={() => onOpen(e)} />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-slate-500">Aucun résultat. Essayez d’élargir vos filtres.</div>
          )}
        </div>
      </section>
    </main>
  );
}

function EventCard({ e, onOpen }) {
  const priceNow = e.basePrice * (1 - e.discountPct / 100);
  return (
    <article
      className="rounded-2xl overflow-hidden bg-white border hover:shadow-md transition group cursor-pointer"
      onClick={onOpen}
    >
      <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
        <img src={e.cover} alt={e.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition" />
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2 text-orange-600 text-sm font-semibold">
          <Percent className="h-4 w-4" /> -{e.discountPct}% dernière minute
        </div>
        <h3 className="mt-1 font-bold leading-snug line-clamp-2">{e.title}</h3>
        <div className="mt-1 text-sm text-slate-600 flex items-center gap-2">
          <MapPin className="h-4 w-4" /> {e.city} • {e.country}
        </div>
        <div className="mt-1 text-sm text-slate-600 flex items-center gap-2">
          <CalendarDays className="h-4 w-4" /> {dateFmt(e.date)}
        </div>
        <div className="mt-3 flex items-baseline gap-3">
          <div className="text-lg font-bold">{euro(priceNow)}</div>
          <div className="text-sm line-through text-slate-400">{euro(e.basePrice)}</div>
        </div>
        <div className="mt-2 text-xs text-slate-500">{e.remaining} places restantes</div>
        <button className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white">
          <Ticket className="h-4 w-4" /> Voir & réserver
        </button>
      </div>
    </article>
  );
}

function EventPage({ e, qty, setQty, priceWithDiscount, lineTotal, buyerFees, payTotal, onBack, onCheckout }) {
  const priceNow = priceWithDiscount(e);
  const subtotal = lineTotal(e, qty);
  const fees = buyerFees(subtotal);
  const total = payTotal(e, qty);

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={onBack} className="text-slate-600 hover:text-slate-900">
        ← Retour aux résultats
      </button>
      <div className="grid lg:grid-cols-5 gap-6 mt-4">
        <div className="lg:col-span-3 rounded-2xl overflow-hidden bg-white border">
          <img src={e.cover} alt={e.title} className="w-full h-[320px] object-cover" />
          <div className="p-4">
            <h1 className="text-2xl font-black">{e.title}</h1>
            <div className="mt-1 text-sm text-slate-600 flex items-center gap-2">
              <MapPin className="h-4 w-4" /> {e.venue} – {e.city}, {e.country}
            </div>
            <div className="text-sm text-slate-600 flex items-center gap-2 mt-1">
              <CalendarDays className="h-4 w-4" /> {dateFmt(e.date)}
            </div>
            <p className="mt-4 text-slate-700 leading-relaxed">{e.description}</p>
          </div>
        </div>

        <aside className="lg:col-span-2 bg-white border rounded-2xl p-4 h-fit sticky top-24">
          <div className="flex items-center gap-2 text-orange-600 text-sm font-semibold">
            <Percent className="h-4 w-4" /> -{e.discountPct}% dernière minute
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <div className="text-2xl font-bold">{euro(priceNow)}</div>
            <div className="text-sm line-through text-slate-400">{euro(e.basePrice)}</div>
          </div>

          <div className="mt-4">
            <label className="block text-sm text-slate-600">Quantité</label>
            <div className="mt-1 inline-flex items-center gap-2">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 rounded-xl border">
                -
              </button>
              <span className="w-10 text-center font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(e.remaining, q + 1))} className="px-3 py-2 rounded-xl border">
                +
              </button>
              <span className="text-xs text-slate-500">{e.remaining} dispo</span>
            </div>
          </div>

          <div className="mt-4 border-t pt-4 space-y-2 text-sm">
            <Row label="Sous-total" value={euro(subtotal)} />
            <Row label="Frais de service" value={euro(fees)} />
            <Row label="Total à payer" value={euro(total)} bold />
          </div>

          <button
            onClick={onCheckout}
            className="mt-4 w-full px-4 py-3 rounded-xl bg-slate-900 text-white font-semibold inline-flex items-center justify-center gap-2"
          >
            <CreditCard className="h-5 w-5" /> Payer maintenant (démo)
          </button>
          <button
            onClick={() => stripeCheckout(e, 1)}
            className="mt-2 w-full px-4 py-3 rounded-xl border font-semibold inline-flex items-center justify-center gap-2"
          >
            <CreditCard className="h-5 w-5" /> Payer avec Stripe
          </button>
          <div className="mt-2 text-xs text-slate-500">Stripe nécessite la route <code>/api/create-checkout-session</code> côté serveur.</div>
        </aside>
      </div>
    </main>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "font-semibold" : ""}`}>
      <div>{label}</div>
      <div>{value}</div>
    </div>
  );
}

function Checkout({ e, qty, payTotal, buyerFees, onConfirm, onBack }) {
  const subtotal = e.basePrice * (1 - e.discountPct / 100) * qty;
  const fees = buyerFees(subtotal);
  const total = payTotal(e, qty);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={onBack} className="text-slate-600 hover:text-slate-900">
        ← Retour
      </button>
      <div className="grid md:grid-cols-2 gap-6 mt-4">
        <section className="bg-white rounded-2xl border p-4">
          <h2 className="text-lg font-bold">Paiement (démo)</h2>
          <div className="mt-3 grid gap-3">
            <input className="border rounded-xl p-3" placeholder="Titulaire de la carte" />
            <div className="grid grid-cols-3 gap-3">
              <input className="border rounded-xl p-3" placeholder="Numéro de carte" />
              <input className="border rounded-xl p-3" placeholder="MM/AA" />
              <input className="border rounded-xl p-3" placeholder="CVC" />
            </div>
            <button
              onClick={onConfirm}
              className="mt-2 w-full px-4 py-3 rounded-xl bg-slate-900 text-white font-semibold inline-flex items-center justify-center gap-2"
            >
              <CreditCard className="h-5 w-5" /> Confirmer & payer {euro(total)}
            </button>
            <button
              onClick={() => stripeCheckout(e, qty)}
              className="w-full px-4 py-3 rounded-xl border font-semibold inline-flex items-center justify-center gap-2"
            >
              <CreditCard className="h-5 w-5" /> Payer avec Stripe
            </button>
            <p className="text-xs text-slate-500">Démo: aucun paiement réel n'est effectué sans Stripe.</p>
          </div>
        </section>
        <aside className="bg-white rounded-2xl border p-4">
          <h3 className="font-semibold">Résumé</h3>
          <div className="mt-2 text-sm text-slate-700">{e.title}</div>
          <div className="text-sm text-slate-600 flex items-center gap-2">
            <CalendarDays className="h-4 w-4" /> {dateFmt(e.date)}
          </div>
          <div className="mt-3 text-sm">
            Quantité: <span className="font-semibold">{qty}</span>
          </div>
          <div className="mt-3 border-t pt-3 space-y-2 text-sm">
            <Row label="Sous-total" value={euro(subtotal)} />
            <Row label="Frais de service" value={euro(fees)} />
            <Row label="Total" value={euro(total)} bold />
          </div>
        </aside>
      </div>
    </main>
  );
}

function TicketScreen({ e, qty, onHome }) {
  const ref = Math.random().toString(36).slice(2, 10).toUpperCase();
  return (
    <main className="max-w-3xl mx-auto px-4 py-12 text-center">
      <Ticket className="w-12 h-12 mx-auto" />
      <h1 className="text-2xl font-black mt-2">Réservation confirmée 🎉</h1>
      <p className="text-slate-600 mt-1">Votre ticket est prêt. Présentez le QR à l'entrée.</p>

      <div className="mt-6 inline-block bg-white border rounded-2xl p-6">
        <div className="text-left">
          <div className="font-bold">{e.title}</div>
          <div className="text-sm text-slate-600 flex items-center gap-2">
            <CalendarDays className="h-4 w-4" /> {dateFmt(e.date)}
          </div>
          <div className="text-sm text-slate-600 flex items-center gap-2">
            <MapPin className="h-4 w-4" /> {e.venue} – {e.city}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-center">
          <div className="p-6 bg-slate-100 rounded-xl">
            {/* Faux QR */}
            <div className="grid grid-cols-6 gap-1">
              {Array.from({ length: 36 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 ${Math.random() > 0.5 ? "bg-slate-900" : "bg-white"} border border-slate-200`}
                ></div>
              ))}
            </div>
            <div className="mt-2 text-xs text-slate-500">Ref: {ref} • {qty} place(s)</div>
          </div>
        </div>
      </div>

      <button onClick={onHome} className="mt-8 px-5 py-3 rounded-xl bg-slate-900 text-white">
        Retour à l’accueil
      </button>
    </main>
  );
}

function Organizer({ events, createEvent, priceWithDiscount, organizerPayout, onOpen }) {
  const [form, setForm] = useState({
    title: "",
    city: "Paris",
    country: "FR",
    venue: "",
    date: new Date().toISOString().slice(0, 16), // input datetime-local compatible
    category: "concert",
    basePrice: 50,
    discountPct: 20,
    remaining: 50,
    cover:
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?q=80&w=1600&auto=format&fit=crop",
    description: "",
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title || !form.venue) return alert("Merci de compléter le titre et le lieu.");
    const payload = {
      ...form,
      basePrice: Number(form.basePrice),
      discountPct: Number(form.discountPct),
      remaining: Number(form.remaining),
    };
    createEvent(payload);
    alert("Événement créé ! Il apparaît maintenant dans la liste.");
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-2xl border p-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Plus className="h-5 w-5" /> Créer un événement / prestation
          </h2>
          <form onSubmit={handleCreate} className="grid md:grid-cols-2 gap-3 mt-3">
            <input
              className="border rounded-xl p-3"
              placeholder="Titre"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              className="border rounded-xl p-3"
              placeholder="Lieu (salle, prestataire…)"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
            <input
              className="border rounded-xl p-3"
              placeholder="Ville"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <input
              className="border rounded-xl p-3"
              placeholder="Pays (code)"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
            <select
              className="border rounded-xl p-3"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="datetime-local"
              className="border rounded-xl p-3"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <input
              type="number"
              className="border rounded-xl p-3"
              placeholder="Prix de base (€)"
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
            />
            <input
              type="number"
              className="border rounded-xl p-3"
              placeholder="Remise %"
              value={form.discountPct}
              onChange={(e) => setForm({ ...form, discountPct: e.target.value })}
            />
            <input
              type="number"
              className="border rounded-xl p-3"
              placeholder="Places restantes"
              value={form.remaining}
              onChange={(e) => setForm({ ...form, remaining: e.target.value })}
            />
            <input
              className="md:col-span-2 border rounded-xl p-3"
              placeholder="Image (URL)"
              value={form.cover}
              onChange={(e) => setForm({ ...form, cover: e.target.value })}
            />
            <textarea
              className="md:col-span-2 border rounded-xl p-3"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <button type="submit" className="md:col-span-2 px-4 py-3 rounded-xl bg-slate-900 text-white font-semibold">
              Publier
            </button>
          </form>
        </section>

        <aside className="bg-white rounded-2xl border p-4 h-fit sticky top-24">
          <h3 className="font-semibold flex items-center gap-2">
            <BarChart2 className="h-5 w-5" /> Aperçu financier (commission)
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            La plateforme retient <span className="font-semibold">{Math.round(PLATFORM_COMMISSION * 100)}%</span> par transaction. L'acheteur paie des
            frais de <span className="font-semibold">{Math.round(USER_SERVICE_FEE * 100)}%</span>.
          </p>
          <div className="mt-3 space-y-3">
            {events.slice(0, 3).map((e) => {
              const now = priceWithDiscount(e);
              const payout = now * e.remaining * (1 - PLATFORM_COMMISSION);
              return (
                <div key={e.id} className="border rounded-xl p-3">
                  <div className="font-semibold line-clamp-1">{e.title}</div>
                  <div className="text-sm text-slate-600">
                    {e.city} • {dateFmt(e.date)}
                  </div>
                  <div className="mt-1 text-sm">
                    Prix actuel: <span className="font-semibold">{euro(now)}</span>
                  </div>
                  <div className="text-sm">
                    Reste: <span className="font-semibold">{e.remaining}</span> • Potentiel net estimé: <span className="font-semibold">{euro(payout)}</span>
                  </div>
                  <button className="mt-2 px-3 py-2 rounded-xl border text-sm" onClick={() => onOpen(e)}>
                    Voir la fiche
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-bold">Mes événements (exemple)</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
          {events.map((e) => (
            <EventCard key={e.id} e={e} onOpen={() => onOpen(e)} />
          ))}
        </div>
      </section>
    </main>
  );
}

// 🎵 Liste Musiciens
function Musicians({ musicians, onRequest }) {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const filtered = useMemo(() => {
    return musicians
      .filter((m) => [m.name, m.role, m.bio, m.tags.join(" ")].join(" ").toLowerCase().includes(q.toLowerCase()))
      .filter((m) => (city ? m.city.toLowerCase().includes(city.toLowerCase()) : true));
  }, [musicians, q, city]);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Musiciens & DJs disponibles</h1>
        <div className="text-sm text-slate-600">{filtered.length} profils</div>
      </div>

      <div className="mt-4 grid md:grid-cols-3 gap-3">
        <div className="md:col-span-2 flex gap-2 bg-white rounded-2xl p-2 border">
          <div className="flex items-center px-3 gap-2 flex-1">
            <Search className="h-5 w-5" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher un musicien (nom, style, tag)"
              className="w-full outline-none py-2"
            />
          </div>
        </div>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Ville (ex: Paris)"
          className="border rounded-xl p-3 bg-white"
        />
      </div>

      <section className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => (
          <MusicianCard key={m.id} m={m} onRequest={() => onRequest(m)} />
        ))}
      </section>
    </main>
  );
}

function MusicianCard({ m, onRequest }) {
  return (
    <article className="rounded-2xl overflow-hidden bg-white border hover:shadow-md transition">
      <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
        <img src={m.photo} alt={m.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold leading-snug line-clamp-1">{m.name}</h3>
          <div className="text-xs px-2 py-1 rounded-lg bg-slate-100">{m.city}</div>
        </div>
        <div className="mt-1 text-sm text-slate-600">{m.role}</div>
        <div className="mt-2 text-xs text-slate-500 line-clamp-2">{m.bio}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {m.tags.map((t, i) => (
            <span key={i} className="text-xs px-2 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
              #{t}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <div className="text-lg font-bold">à partir de {euro(m.priceFrom)}</div>
          <div className="text-xs text-slate-500">/prestation</div>
        </div>
        <button
          onClick={onRequest}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white"
        >
          <UserPlus className="h-4 w-4" /> Demander une dispo
        </button>
      </div>
    </article>
  );
}

// 📸 Liste Photographes / Vidéastes
function Photographers({ photographers, onRequest }) {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const filtered = useMemo(() => {
    return photographers
      .filter((p) => [p.name, p.role, p.bio, p.tags.join(" ")].join(" ").toLowerCase().includes(q.toLowerCase()))
      .filter((p) => (city ? p.city.toLowerCase().includes(city.toLowerCase()) : true));
  }, [photographers, q, city]);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Photographes & Vidéastes</h1>
        <div className="text-sm text-slate-600">{filtered.length} profils</div>
      </div>

      <div className="mt-4 grid md:grid-cols-3 gap-3">
        <div className="md:col-span-2 flex gap-2 bg-white rounded-2xl p-2 border">
          <div className="flex items-center px-3 gap-2 flex-1">
            <Search className="h-5 w-5" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher un photographe (nom, style, tag)"
              className="w-full outline-none py-2"
            />
          </div>
        </div>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Ville (ex: Paris)"
          className="border rounded-xl p-3 bg-white"
        />
      </div>

      <section className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <PhotographerCard key={p.id} p={p} onRequest={() => onRequest(p)} />
        ))}
      </section>
    </main>
  );
}

function PhotographerCard({ p, onRequest }) {
  return (
    <article className="rounded-2xl overflow-hidden bg-white border hover:shadow-md transition">
      <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
        <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold leading-snug line-clamp-1">{p.name}</h3>
          <div className="text-xs px-2 py-1 rounded-lg bg-slate-100">{p.city}</div>
        </div>
        <div className="mt-1 text-sm text-slate-600">{p.role}</div>
        <div className="mt-2 text-xs text-slate-500 line-clamp-2">{p.bio}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {p.tags.map((t, i) => (
            <span key={i} className="text-xs px-2 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
              #{t}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <div className="text-lg font-bold">à partir de {euro(p.priceFrom)}</div>
          <div className="text-xs text-slate-500">/prestation</div>
        </div>
        <button
          onClick={onRequest}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white"
        >
          <Camera className="h-4 w-4" /> Demander une dispo
        </button>
      </div>
    </article>
  );
}

// 📨 Modal de contact (musiciens & photographes)
function ContactModal({ open, onClose, target }) {
  const [form, setForm] = useState({ name: "", email: "", city: "", date: "", message: "Bonjour, êtes-vous disponible ?" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open && target) setForm((f) => ({ ...f, message: `Bonjour ${target.name}, êtes-vous disponible pour mon évènement ?` }));
  }, [open, target]);

  if (!open || !target) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.date) return alert("Merci de renseigner au moins votre nom, email et date.");
    setSending(true);
    try {
      await sendEmailViaApi(target, form);
      alert("Votre demande a été envoyée ou ouverte dans votre client mail. Merci !");
      onClose();
    } catch (err) {
      alert("Une erreur est survenue. Réessayez plus tard.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg mx-auto bg-white rounded-2xl border shadow-xl p-4">
        <div className="flex items-center justify-between">
          <div className="text-lg font-bold">Demande de disponibilité</div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-1 text-sm text-slate-600">Cible: <span className="font-semibold">{target.name}</span>{target.city ? ` – ${target.city}` : ""}</div>
        <form onSubmit={submit} className="mt-3 grid gap-2">
          <input className="border rounded-xl p-3" placeholder="Votre nom" value={form.name} onChange={(e)=>setForm({...form, name: e.target.value})} />
          <input className="border rounded-xl p-3" placeholder="Votre email" value={form.email} onChange={(e)=>setForm({...form, email: e.target.value})} />
          <div className="grid grid-cols-2 gap-2">
            <input className="border rounded-xl p-3" placeholder="Ville de l'évènement" value={form.city} onChange={(e)=>setForm({...form, city: e.target.value})} />
            <input type="date" className="border rounded-xl p-3" value={form.date} onChange={(e)=>setForm({...form, date: e.target.value})} />
          </div>
          <textarea className="border rounded-xl p-3" rows={4} value={form.message} onChange={(e)=>setForm({...form, message: e.target.value})} />
          <button type="submit" disabled={sending} className="mt-2 px-4 py-3 rounded-xl bg-slate-900 text-white font-semibold disabled:opacity-60 disabled:cursor-not-allowed">
            {sending ? "Envoi…" : "Envoyer la demande"}
          </button>
          <p className="text-xs text-slate-500">Astuce: sans API e‑mail, un brouillon s'ouvrira via <code>mailto:</code>.</p>
        </form>
      </div>
    </div>
  );
}

// ✅ Mini test-suite visuelle (calculs & email)
function TestSuite() {
  const [results, setResults] = useState([]);
  useEffect(() => {
    const cases = [];

    const t1 = computePayTotal(100, 20, 2); // 160 + 4.8 = 164.8
    cases.push({ name: "Total avec remise 20% (2 unités)", got: t1.toFixed(2), expect: (160 + 4.8).toFixed(2) });

    const t2 = computePayTotal(5, 50, 1); // 2.5 + 0.5 = 3.0
    cases.push({ name: "Frais min 0,50€", got: t2.toFixed(2), expect: (2.5 + 0.5).toFixed(2) });

    const payout = computeOrganizerPayout(50, 10, 3); // 45*3=135 ; 12% -> 118.8
    cases.push({ name: "Payout organisateur (12%)", got: payout.toFixed(1), expect: (135 * (1 - 0.12)).toFixed(1) });

    const p = computePriceWithDiscount(70, 15); // 59.5
    cases.push({ name: "Prix remisé 15%", got: p.toFixed(1), expect: (59.5).toFixed(1) });

    const dummyTarget = { name: "DJ Test", email: "djtest@example.com" };
    const dummyForm = { name: "Alice", email: "alice@example.com", city: "Paris", date: "2025-12-31", message: "Hello" };
    const payload = buildEmailPayload(dummyTarget, dummyForm);
    const ok = payload.subject.includes("DJ Test") && payload.text.includes("Alice") && payload.from.includes("alice@example.com") && payload.to.includes("djtest@example.com");
    cases.push({ name: "Email payload (avec to/from)", got: ok ? "OK" : "KO", expect: "OK" });

    // Nouveau test: sujet contient ville si fournie
    const payload2 = buildEmailPayload({ name: "Test" }, { name: "Bob", email: "b@ex.com", city: "Lyon", date: "2025-01-01" });
    cases.push({ name: "Sujet inclut la ville", got: /Lyon/.test(payload2.subject) ? "OK" : "KO", expect: "OK" });

    setResults(cases.map((c) => ({ ...c, pass: c.got === c.expect })));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 mt-8">
      <div className="rounded-2xl border bg-white p-4">
        <div className="text-sm font-semibold">Tests (calculs & email)</div>
        <ul className="mt-2 grid sm:grid-cols-2 lg:grid-cols-5 gap-2 text-sm">
          {results.map((r, i) => (
            <li
              key={i}
              className={`px-3 py-2 rounded-xl border ${r.pass ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
            >
              <div className="font-medium line-clamp-1">{r.name}</div>
              <div className="text-xs">got: {r.got} • expect: {r.expect}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="max-w-7xl mx-auto px-4 py-8 text-sm text-slate-600 grid md:grid-cols-3 gap-6">
        <div>
          <div className="font-black">
            Lastevents<span className="text-orange-500">.com</span>
          </div>
          <p className="mt-2">
            Plateforme internationale d'événements de dernière minute: concerts, mariages, festivals, anniversaires,
            business.
          </p>
        </div>
        <div>
          <div className="font-semibold">Pour les organisateurs</div>
          <ul className="mt-2 space-y-1">
            <li className="text-slate-600">Publier un événement</li>
            <li className="text-slate-600">Commission & tarifs</li>
            <li className="text-slate-600">Aide & support</li>
          </ul>
        </div>
        <div>
          <div className="font-semibold">Légal</div>
          <ul className="mt-2 space-y-1">
            <li className="text-slate-600">CGV</li>
            <li className="text-slate-600">Confidentialité</li>
            <li className="text-slate-600">Cookies</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

/*
--- Notes d'intégration serveur (Next.js recommandé) ---

1) NextAuth
- Installer: npm i next-auth
- Créer /app/api/auth/[...nextauth]/route.ts avec vos providers (ex: Google, GitHub, Email).
- Sur le client, les boutons appellent /api/auth/signin et /api/auth/signout (déjà câblé via nextAuthSignIn/Out()).

2) Stripe Checkout
- Installer: npm i stripe
- Créer /app/api/create-checkout-session/route.ts
  Exemple minimal:

  import { NextResponse } from 'next/server'
  import Stripe from 'stripe'
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' })
  export async function POST(req: Request) {
    const { title, unitAmount, quantity, currency, successUrl, cancelUrl } = await req.json()
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price_data: { currency, unit_amount: unitAmount, product_data: { name: title } }, quantity }],
      success_url: successUrl,
      cancel_url: cancelUrl,
    })
    return NextResponse.json({ url: session.url })
  }

- Variables d'env: STRIPE_SECRET_KEY, NEXTAUTH_SECRET, NEXTAUTH_URL, etc.
- Commission plateforme: à implémenter via Stripe Connect (destination charges / application_fee_amount).
*/
