# Fenro - Användarguide

## 🎯 Vad är Fenro?

Fenro är en plattform där du kan hosta din hemsida och sälja produkter direkt från din egen webbplats. Vi hanterar hosting, produkter, ordrar och betalningar åt dig.

## 🚀 Kom igång på 5 minuter

### Steg 1: Koppla ditt Vercel-konto

1. Gå till **Dashboard → Hemsida**
2. Klicka på **"Koppla Vercel"**
3. Logga in på Vercel (eller skapa ett gratis konto)
4. Godkänn Fenro-appen

### Steg 2: Ladda upp din hemsida

Du har två alternativ:

#### Alternativ A: Ladda upp ZIP-fil
1. Packa din hemsida i en ZIP-fil
2. Klicka på **"Ladda upp ZIP"**
3. Välj din fil (max 100MB)
4. Vänta på att uppladdningen är klar

#### Alternativ B: Koppla GitHub-repo
1. Klicka på **"Koppla GitHub-repo"**
2. Ange URL till ditt repository
3. Välj branch (vanligtvis "main")
4. Klicka **"Koppla repository"**

### Steg 3: Deploya

1. Klicka på **"Deploya till Vercel"**
2. Vänta medan din hemsida deployar (tar ca 1-2 minuter)
3. När statusen blir "Live" är din hemsida redo!

## 🛍️ Lägg till produkter på din hemsida

### Steg 1: Skapa produkter

1. Gå till **Dashboard → Produkter**
2. Klicka **"Lägg till produkt"**
3. Fyll i:
   - Produktnamn
   - Beskrivning
   - Pris
   - Lagersaldo
   - Kategori
4. Spara produkten

### Steg 2: Integrera shop-scriptet

1. Gå till **Dashboard → Hemsida**
2. Scrolla ner till **"Shop Integration"**
3. Klicka **"Kopiera kod"**
4. Klistra in koden i din hemsidas HTML, där du vill att produkterna ska visas

#### Exempel:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Min Butik</title>
</head>
<body>
    <h1>Välkommen till min butik!</h1>
    
    <!-- Fenro Shop Integration -->
    <script src="https://fenro.com/shop.js" data-shop-id="din-shop-id"></script>
    <div id="fenro-products"></div>
    <div id="fenro-cart"></div>
</body>
</html>
```

### Steg 3: Deploya igen

1. Om du laddade upp din hemsida som ZIP - ladda upp den igen med den nya koden
2. Om du använder GitHub - pusha ändringarna till ditt repo
3. Klicka **"Deploya till Vercel"** igen
4. Produkterna visas nu automatiskt på din hemsida!

## 📦 Hur fungerar det?

### För dig (ägaren)

1. **Lägg till produkter** i Fenro Dashboard
2. **Produkterna visas automatiskt** på din hemsida
3. När en kund köper något → **Order skapas automatiskt** i Fenro
4. Du ser alla ordrar i **Dashboard → Ordrar**
5. Du kan hantera orderstatus (Skickad, Levererad, etc.)

### För dina kunder

1. Besöker din hemsida
2. Ser alla produkter från Fenro
3. Lägger produkter i varukorgen
4. Går igenom kassan
5. Får orderbekräftelse via email

## 🎨 Anpassa din hemsida

### Textredigering

Du kan redigera texter direkt:
1. Gå till **Dashboard → Hemsida**
2. Klicka på **"Anpassa"**
3. Ändra:
   - Webbplatstitel
   - Beskrivning
   - Färger
   - Typsnitt
4. Spara ändringarna

### Mall-system

Välj bland våra färdiga mallar:
1. **Modern E-handel** - Stilren och modern
2. **Minimalistisk** - Enkel och ren
3. **Kreativ** - Perfekt för kreativa företag

## 📊 Följ din försäljning

### Statistik

Gå till **Dashboard → Statistik** för att se:
- Totala intäkter
- Antal ordrar
- Produktförsäljning
- Kundstatistik
- Besökardata

### Ordrar

Gå till **Dashboard → Ordrar** för att:
- Se alla ordrar
- Uppdatera orderstatus
- Exportera orderdata
- Skicka meddelanden till kunder

## 🔧 Avancerade funktioner

### Egen domän

Istället för `din-site.vercel.app` kan du använda din egen domän:
1. Gå till **Dashboard → Inställningar → Domän**
2. Ange din domän (t.ex. `minbutik.se`)
3. Följ instruktionerna för DNS-inställningar
4. Klicka **"Verifiera domän"**

### Team-medlemmar

Bjud in teammedlemmar:
1. Gå till **Dashboard → Team**
2. Klicka **"Bjud in medlem"**
3. Ange email och välj roll:
   - **Owner** - Full kontroll
   - **Admin** - Hantera inställningar och medlemmar
   - **Editor** - Hantera produkter och ordrar
   - **Viewer** - Kan bara se data

### Integrationer

Koppla externa tjänster:
1. **Stripe** - För betalningar
2. **Klarna** - För delbetalning
3. **Postnord** - För fraktetiketter
4. **Fortnox** - För bokföring

## 💡 Tips & Tricks

### Bästa praxis för produktbilder
- Använd högkvalitativa bilder (minst 1000x1000px)
- Visa produkten från olika vinklar
- Använd vit eller neutral bakgrund
- Komprimera bilderna för snabbare laddning

### Optimera försäljningen
- Skriv tydliga produktbeskrivningar
- Använd SEO-vänliga titlar
- Lägg till kundomdömen
- Erbjud fri frakt över ett visst belopp
- Skicka orderbekräftelser snabbt

### Säkerhet
- Använd starkt lösenord
- Aktivera 2-faktorautentisering
- Logga regelbundet ut från publika datorer
- Håll din kontaktinformation uppdaterad

## ❓ Vanliga frågor

### Hur mycket kostar det?
Fenro är gratis att komma igång med. Vi tar en liten provision på varje försäljning.

### Kan jag använda vilken hemsida som helst?
Ja! Fenro fungerar med alla typer av hemsidor - React, Vue, WordPress, eller bara HTML/CSS.

### Vad händer om min hemsida kraschar?
Fenro hanterar hosting via Vercel som har 99.9% uptime. Om något händer får du automatisk notifikation.

### Kan jag byta mall senare?
Ja, du kan när som helst byta till en annan mall. Dina produkter och ordrar påverkas inte.

### Hur får jag betalt?
Betalningar går via Stripe/Klarna och sätts in direkt på ditt bankkonto inom 2-3 arbetsdagar.

## 🆘 Support

Behöver du hjälp?
- **Email**: support@fenro.com
- **Chat**: Klicka på chat-ikonen längst ner till höger
- **Dokumentation**: [docs.fenro.com](https://docs.fenro.com)
- **Status**: [status.fenro.com](https://status.fenro.com)

## 🎉 Lycka till!

Du är nu redo att börja sälja online med Fenro. Välkommen till framtiden av e-handel!

