# Script de démonstration — Relais Diaspora (J8)

Durée cible : 3–5 min. Deux sessions : **client** puis **intervenant** (navigation privée / deux navigateurs).

Comptes : `client@relais.demo` / `intervenant@relais.demo` — mdp `password`, code OTP affiché en dev.

---

## 1. Le problème (0:00–0:30)

> « La diaspora veut aider sa famille au pays, mais échanger des contacts personnels est dangereux.
> Relais Diaspora sécurise tout le parcours : demande → offre → mission → paiement séquestre — sans jamais donner les coordonnées. »

Montrer la page de login → saisir email + mdp → code OTP → accueil.

## 2. Côté client (0:30–1:30)

- **Nouvelle demande** (`+`) : choisir un type (ex. courses), remplir titre/description/lieu/budget → publier.
- Retour accueil : la demande apparaît avec son statut.
- Dès qu'une offre arrive : ouvrir la demande → **accepter l'offre** → mission créée, paiement initié (séquestre).
- Ouvrir le **suivi mission** : timeline des étapes, carte de contrepartie **sans coordonnées** (montrer qu'aucun tel/email n'apparaît).

## 3. Côté intervenant (1:30–2:30)

- Login `intervenant@relais.demo` → accueil intervenant : demandes publiées.
- **Faire une offre** (prix + délai) sur la demande du client.
- Une fois acceptée : ouvrir la mission → faire avancer les étapes
  (`en cours` → `preuve déposée` avec note/photo → `en route` → `livrée`).
- Afficher le **code de remise** (visible une seule fois côté intervenant).

## 4. Retour client — clôture (2:30–3:30)

- Mission `livrée` → saisir le **code de remise** → paiement `payout_sent`.
- Laisser l'intervenant confirmer la réception → paiement `closed`.
- Laisser un **avis** (note + commentaire).

## 5. Sécurité en live (3:30–4:30)

- Dans le chat mission, envoyer : *« ajoute-moi sur whatsapp »* →
  **message bloqué**, bandeau d'avertissement, rien d'envoyé.
- Login `responsable@relais.demo` → dashboard : **alerte visible** → la marquer traitée.
- (Optionnel) montrer la bannière **hors connexion** : couper le réseau dans les DevTools.

## 6. Chute (4:30–5:00)

> « Courses, services, démarches : la diaspora agit, la plateforme protège.
> Relais Diaspora — simplon.co, projet de fin de séquence. »

---

## Checklist avant enregistrement

- [ ] Stack `docker compose up -d` + `npm run dev` (ou build `frontend/dist` sur :8080)
- [ ] Seed propre : `docker compose exec api php artisan migrate:fresh --seed`
- [ ] Compte intervenant **validé** (`intervenant@relais.demo`)
- [ ] Notifications du navigateur coupées, fond d'écran propre
- [ ] Avoir une mission « en cours » de prête pour la partie suivi
