# 📚 Carnet de Suivi - Guide de Déploiement GitHub Pages

## 🚀 Comment mettre en ligne votre carnet de suivi gratuitement

### Prérequis
- ✅ Compte GitHub existant
- ✅ Vos fichiers du carnet de suivi

## 📋 Étapes détaillées

### 1️⃣ **Créer un nouveau repository**

1. Allez sur [GitHub.com](https://github.com) et connectez-vous
2. Cliquez sur le bouton **"New"** ou **"+"** en haut à droite → **"New repository"**
3. **Nom du repository** : `mon-carnet-suivi` (ou le nom que vous voulez)
4. **Description** : `Mon carnet de suivi personnel`
5. **Visibilité** : Choisissez "Public" (nécessaire pour GitHub Pages gratuit)
6. ⚠️ **IMPORTANT** : Cochez **"Add a README file"**
7. Cliquez sur **"Create repository"**

### 2️⃣ **Télécharger vos fichiers**

**Option A - Interface web GitHub (Simple) :**

1. Dans votre nouveau repository, cliquez sur **"uploading an existing file"** ou **"Add file" > "Upload files"**
2. **Glissez-déposez** vos 4 fichiers :
   - `index.html`
   - `style.css`
   - `app.js`
   - `storage.js`
3. Dans le bas, ajoutez un message de commit : `Ajout des fichiers du carnet de suivi`
4. Cliquez sur **"Commit changes"**

**Option B - Git (Si vous avez Git installé) :**
```bash
git clone https://github.com/VOTRE-NOM-UTILISATEUR/mon-carnet-suivi.git
cd mon-carnet-suivi
# Copiez vos fichiers dans le dossier
git add .
git commit -m "Ajout des fichiers du carnet de suivi"
git push origin main
```

### 3️⃣ **Activer GitHub Pages**

1. Dans votre repository, allez dans **"Settings"** (onglet en haut)
2. Dans le menu de gauche, cliquez sur **"Pages"**
3. Dans **"Source"**, sélectionnez **"Deploy from a branch"**
4. Dans **"Branch"**, sélectionnez **"main"** et **"/ (root)"**
5. Cliquez sur **"Save"**

### 4️⃣ **Attendre et récupérer votre URL**

1. ⏱️ **Attendez 2-5 minutes** pour le déploiement
2. 🔄 **Rafraîchissez la page** Settings > Pages
3. Vous verrez une **URL verte** comme : `https://votre-nom-utilisateur.github.io/mon-carnet-suivi`
4. **Cliquez sur l'URL** pour voir votre carnet en ligne !

## 🎉 **Félicitations !**

Votre carnet de suivi est maintenant en ligne et accessible depuis n'importe où !

### URL de votre site :
`https://VOTRE-NOM-UTILISATEUR.github.io/mon-carnet-suivi`

## 📱 **Utilisation**

- **Depuis n'importe quel appareil** (ordinateur, téléphone, tablette)
- **Sauvegarde automatique** dans le navigateur
- **Fonctionne hors ligne** après le premier chargement
- **Synchronisation** entre appareils via le cloud GitHub

## 🔧 **Mises à jour futures**

Pour modifier votre carnet :
1. Modifiez les fichiers dans GitHub
2. Committez les changements
3. Les modifications seront automatiques après 2-3 minutes

## 💡 **Conseils**

- **Favoris** : Ajoutez l'URL à vos favoris
- **Partage** : Vous pouvez partager l'URL avec qui vous voulez
- **Sauvegarde** : Vos données sont sauvegardées dans GitHub ET dans le navigateur

---

**✨ Votre carnet de suivi est maintenant libre et accessible partout dans le monde ! ✨**
