# Action Trainer - Manuale d'Uso

Benvenuto in Action Trainer, la tua applicazione personalizzabile per l'allenamento visivo e a tempo! Questo manuale ti guiderà attraverso tutte le funzionalità disponibili.

## Interfaccia Principale

L'applicazione è divisa in due sezioni principali:

1.  **Area di Visualizzazione (a sinistra):** È l'area principale dove vengono mostrati i timer, le frecce, i giochi e tutti gli stimoli visivi.
2.  **Barra Laterale dei Controlli (a destra):** Qui puoi personalizzare ogni modalità di allenamento, gestire le impostazioni globali e salvare le tue configurazioni.

### Selettore di Modalità

In cima all'area di visualizzazione, troverai una barra con delle schede (Timer, Arrows, etc.). Clicca su una di queste schede per attivare la modalità di allenamento corrispondente e visualizzare i suoi controlli specifici nella barra laterale.

---

## Modalità di Allenamento e Giochi

### 1. Timer (Conto alla Rovescia)

Questa modalità ti permette di creare una serie di conti alla rovescia personalizzati, ideali per allenamenti a intervalli (HIIT), sessioni di studio (tecnica del pomodoro) o qualsiasi attività a tempo.

**Come si usa:**

-   **Durations (seconds):** Inserisci una sequenza di durate separate da virgola o spazio.
-   **Aggiungere Titoli (Opzionale):** Per dare un nome a ogni segmento, usa il formato `Titolo:Secondi` (es. `Warmup:60, Sprint:30, Rest:60`).
-   **Start/Pause:** Avvia o mette in pausa la sequenza di timer.
-   **Reset:** Riporta il timer al primo segmento della sequenza.
-   **Sound Test:** Puoi testare i suoni di "tick" (per gli ultimi 3 secondi) e "alarm" (allo scadere del tempo) che vengono riprodotti durante il conto alla rovescia.

### 2. Arrows (Segui la Freccia)

Mostra una sequenza di frecce direzionali (su, giù, sinistra, destra) per allenare i tempi di reazione e la coordinazione.

**Come si usa:**

-   **Interval (seconds):** Imposta ogni quanti secondi deve apparire la freccia successiva.
-   **Sequence:** Scrivi la sequenza di frecce desiderata usando le parole `up`, `down`, `left`, `right`, separate da virgola o spazio.
-   **Start/Pause:** Avvia o ferma la visualizzazione della sequenza.
-   **Reset:** Ferma la sequenza e la riporta all'inizio.

### 3. Traffic Light (Semaforo)

Simula un semaforo, alternando i colori verde, arancione e rosso. Utile per esercizi di tipo "partenza e stop".

**Come si usa:**

-   **Interval (seconds):** Imposta la durata di visualizzazione di ogni colore.
-   **Sequence Mode:**
    -   **Predefined:** I colori seguiranno la sequenza classica verde -> arancione -> rosso.
    -   **Random:** I colori verranno mostrati in ordine casuale.
-   **Start/Pause & Reset:** Avviano, fermano e resettano la sequenza.

### 4. Tris

Un classico gioco del Tris per due giocatori (X e O).

**Come si usa:**

-   **Prossimo a muovere:** Seleziona quale giocatore (`X` o `O`) deve iniziare o fare la prossima mossa.
-   **Display:** Clicca su una casella vuota per fare la tua mossa.
-   **Nuova Partita:** Resetta la griglia per iniziare una nuova partita.

### 5. Forza 4

Il classico gioco in cui bisogna allineare quattro pedine del proprio colore in orizzontale, verticale o diagonale.

**Come si usa:**

-   **Prossimo a muovere:** Seleziona il giocatore (Rosso o Giallo).
-   **Display:** Clicca sui pulsanti in cima alla griglia per far cadere una pedina nella colonna corrispondente.
-   **Nuova Partita:** Inizia una nuova partita.

### 6. Quiz (Quizzone)

Una modalità per gestire un quiz a squadre con domande e risposte a scelta multipla.

**Come si usa:**

-   **Domande e Risposte:** Inserisci le domande nel formato: `Testo Domanda;Opzione1,Opzione2,Opzione3;IndiceRispostaCorretta`.
    -   L'indice della risposta corretta parte da 0. Esempio: `Capitale d'Italia?;Roma,Parigi;0`.
    -   Premi **Carica Domande** per applicare le modifiche.
-   **Punteggi:** Visualizza il punteggio delle due squadre.
-   **Squadra che risponde:** Seleziona quale squadra sta per rispondere alla domanda visualizzata. Il punto (in caso di risposta esatta) verrà assegnato a quella squadra.
-   **Navigazione Domande:** Usa le frecce per passare alla domanda successiva o precedente.
-   **Resetta Quiz:** Azzera i punteggi e lo stato di tutte le domande per ricominciare.

---

## Controlli Globali

Questi controlli, situati in fondo alla barra laterale, sono sempre disponibili indipendentemente dalla modalità selezionata.

### Music & Sounds

-   **Icona Upload:** Clicca per caricare un file audio (es. `.mp3`) dal tuo computer. Questo diventerà la musica di sottofondo.
-   **Icona Mute/Unmute:** Silenzia o riattiva tutti i suoni dell'app, inclusa la musica e i suoni di notifica.
-   **Play/Pause Music:** Riproduce o mette in pausa il file musicale caricato.
-   **Loop Music:** Se attivo, il file musicale verrà riprodotto a ripetizione.

### Configuration

Questa potente funzione ti permette di salvare e caricare le tue impostazioni di allenamento.

-   **Salvare una Configurazione:**
    1.  Clicca su **Save**.
    2.  Inserisci un nome per il tuo file di configurazione.
    3.  Clicca **Save** di nuovo. Verrà scaricato un file `.json` con tutte le impostazioni delle modalità Timer, Arrows, Traffic Light e Quiz.
-   **Caricare una Configurazione:**
    1.  Clicca su **Load**.
    2.  Seleziona un file `.json` precedentemente salvato.
    3.  Le impostazioni verranno caricate istantaneamente nell'applicazione.
