# 🏀 GPU Training Guide (Per il nuovo PC con RTX 5060)

Questa guida ti serve sul nuovo computer per scaricare il codice da GitHub, installare le librerie pesanti che abbiamo ignorato (come PyTorch con supporto CUDA per sfruttare la GPU) e lanciare l'addestramento del modello visivo YOLOv11s per TrackHoops.

---

## 🚀 1. Prerequisiti Hardware & Software
Sul nuovo PC assicurati di avere:
- [ ] **Windows 10/11** con i driver NVIDIA aggiornati (per la tua RTX 5060).
- [ ] **Git** installato (per clonare la repo).
- [ ] **Python 3.10 o 3.11** installato (importante: seleziona "Add python.exe to PATH" durante l'installazione).

---

## 📥 2. Scaricare il Progetto
Apri il terminale (PowerShell) sul nuovo PC e lancia:

```powershell
# Sostituisci questo URL con l'URL reale della tua repo GitHub
git clone https://github.com/tuo-user/TrackHoops_CV.git

# Entra nella cartella del backend del Computer Vision
cd TrackHoops_CV/cv-engine/BE
```

---

## ⚙️ 3. Creazione Ambiente Python & Dipendenze
Questo è lo step cruciale per evitare di sporcare il PC. Creiamo l'ambiente isolato e installiamo **PyTorch con supporto CUDA 12.1** (fondamentale per usare la 5060).

```powershell
# Crea l'ambiente virtuale
python -m venv venv

# Attiva l'ambiente (vedrai "(venv)" all'inizio della riga)
.\venv\Scripts\activate

# Installiamo prima PyTorch versione CUDA (Specifico per schede NVIDIA recenti)
pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121

# Poi installiamo tutto il resto
pip install fastapi "uvicorn[standard]" python-multipart ultralytics opencv-python numpy python-dotenv firebase-admin
```

✅ Per verificare che la scheda video funzioni, sempre nel terminale (col venv attivo) scrivi:
```powershell
python -c "import torch; print('GPU ATTIVA:', torch.cuda.is_available())"
```
*(Se stampa `True`, sei pronto! Se stampa `False`, hai un problema di driver NVIDIA).*

---

## 📦 4. Scaricare il Dataset di Basket
Il modello ha bisogno di guardare migliaia di foto per imparare le 5 classi (Palla, Palla nel Canestro, Giocatore, Canestro, Giocatore che tira).

1. Crea un account gratuito su **Roboflow**.
2. Vai al dataset originale di SwishAI: [Roboflow Universe - Basketball Detection](https://universe.roboflow.com/basketball-6vyfz/basketball-detection-srfkd)
3. Clicca su **Download Dataset**.
4. Scegli il formato **YOLOv8** e scarica lo `.zip`.
5. Estrai il file `.zip`. Prendi la cartella decompressa e mettila interamente dentro `cv-engine/BE`.
6. Rinomina questa cartella in `basketball-detection-srfkd-1` (così il nostro script la troverà automaticamente).

---

## 🔥 5. Lanciare l'Addestramento (Training)
Tutto è pronto. Ora facciamo sudare la 5060!

Assicuraci di essere nel terminale, dentro `cv-engine/BE` con il `(venv)` attivo, e lancia:

```powershell
python train_model.py
```

### Cosa succederà ora:
- Lo script scaricherà il modello base `yolo11s.pt` (pochi MB).
- Inizierà a processare le immagini passandole alla 5060.
- L'addestramento durerà **200 epoche**.
- Vedrai a schermo il tempo stimato ("ETA") e le metriche di accuratezza ("mAP50") che saliranno via via che il modello diventa più intelligente.
- Con una RTX 5060, l'allenamento completo dovrebbe durare **tra 1 e 3 ore** (in base alla grandezza esatta del dataset e del batch size).

### 🏆 Risultato Finale:
Quando finirà, troverai il "cervello" addestrato qui:
`cv-engine/BE/basketball_training/yolo11s_5classes/weights/best.pt`

Quello è il tuo gioiello. Peserà circa 20-30MB e sarà il modello I.A. potentissimo e 100% gratuito che conterà i canestri per TrackHoops! Quando lo avrai, potrai rimetterlo su Git e caricarlo definitivamente sul server di produzione.
