# CutMaster GR

Δωρεάν web εργαλείο για βελτιστοποίηση κοπών βεργών. Όλες οι διαστάσεις είναι σε cm.

## Δομή

- `index.html` — η σελίδα
- `style.css` — εμφάνιση και mobile layout
- `script.js` — λειτουργία της σελίδας και σύνδεση όλων των modules
- `optimizer.js` — αλγόριθμος βελτιστοποίησης
- `drawing.js` — οπτική απεικόνιση των βεργών
- `storage.js` — αποθήκευση στον browser
- `pdf.js` — εκτύπωση / αποθήκευση ως PDF
- `manifest.json` — metadata για εγκατάσταση/PWA
- `service-worker.js` — cache/offline λειτουργία
- `icons/icon.svg` — εικονίδιο

## GitHub Pages

1. Δημιούργησε ένα **Public repository**.
2. Ανέβασε ΟΛΑ τα αρχεία και τον φάκελο `icons`.
3. `Settings` → `Pages`.
4. `Build and deployment` → `Deploy from a branch`.
5. Branch: `main`, Folder: `/ (root)`.
6. Πάτησε `Save`.
7. Μετά από λίγο θα εμφανιστεί ο σύνδεσμος της ιστοσελίδας.

## Σημαντικό

Δεν χρειάζεται server ή βάση δεδομένων. Τα δεδομένα των έργων αποθηκεύονται τοπικά στον browser της κάθε συσκευής μέσω `localStorage`.

Ο optimizer χρησιμοποιεί heuristics για να δίνει προτεραιότητα στα ίδια μήκη και να περιορίζει το ρετάλι. Για πολύ μεγάλες/δύσκολες λίστες δεν εγγυάται μαθηματικά παγκόσμια βέλτιστη λύση.
