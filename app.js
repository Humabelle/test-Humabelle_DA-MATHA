
const state = {
  /** Index de l'image actuellement affichée dans la galerie principale */
  currentImageIndex: 0,

  /** Index de l'image affichée dans le lightbox */
  lightboxImageIndex: 0,

  /** Visibilité du dropdown panier */
  cartOpen: false,

  /** Visibilité du menu mobile */
  mobileMenuOpen: false,

  /** Visibilité du lightbox */
  lightboxOpen: false,

  /** Quantité sélectionnée dans le sélecteur (avant ajout au panier) */
  selectedQuantity: 0,

  /**
   * Panier : tableau d'articles.
   * Chaque article : { id, name, price, imageUrl, quantity }
   */
  cart: [],
};


const PRODUCT = {
  id: "sneaker-001",
  name: "Fall Limited Edition Sneakers",
  price: 125.0,
  originalPrice: 250.0,
  discount: 50,
  description:
    "These low-profile sneakers are your perfect casual wear companion. " +
    "Featuring a durable rubber outer sole, they'll withstand everything the weather can offer.",


  images: [
    {
      mainUrl:
        "images/image-product-1.jpg",
      thumbUrl:
        "images/image-product-1-thumbnail.jpg",
      alt: "Sneaker vue de côté sur fond orange",
    },
    {
      mainUrl:
        "images/image-product-2.jpg",
      thumbUrl:
        "images/image-product-2-thumbnail.jpg",
      alt: "Sneaker vue de trois quarts",
    },
    {
      mainUrl:
        "images/image-product-3.jpg",
      thumbUrl:
        "images/image-product-3-thumbnail.jpg",
      alt: "Sneaker vue du dessus",
    },
    {
      mainUrl:
        "images/image-product-4.jpg",
      thumbUrl:
        "images/image-product-4-thumbnail.jpg",
      alt: "Sneaker posée sur des cailloux",
    },
  ],
};

/* 
   3. SÉLECTEURS DOM —  Centralise tous les éléments du DOM que l'on manipulera.
 */
const DOM = {
  /* --- Galerie --- */
  mainImage: document.getElementById("main-image"),
  thumbnailsContainer: document.getElementById("thumbnails"),
  prevBtnMobile: document.getElementById("prev-btn-mobile"),
  nextBtnMobile: document.getElementById("next-btn-mobile"),

  /* --- Produit --- */
  qtyDisplay: document.getElementById("qty-display"),
  qtyDecreaseBtn: document.getElementById("qty-decrease-btn"),
  qtyIncreaseBtn: document.getElementById("qty-increase-btn"),
  addToCartBtn: document.getElementById("add-to-cart-btn"),

  /* --- Panier --- */
  cartToggleBtn: document.getElementById("cart-toggle-btn"),
  cartDropdown: document.getElementById("cart-dropdown"),
  cartBody: document.getElementById("cart-body"),
  cartBadge: document.getElementById("cart-badge"),

  /* --- Lightbox --- */
  lightboxOverlay: document.getElementById("lightbox-overlay"),
  lightboxMainImage: document.getElementById("lightbox-main-image"),
  lightboxThumbnails: document.getElementById("lightbox-thumbnails"),
  lightboxCloseBtn: document.getElementById("lightbox-close-btn"),
  lightboxPrevBtn: document.getElementById("lightbox-prev-btn"),
  lightboxNextBtn: document.getElementById("lightbox-next-btn"),

  /* --- Menu mobile --- */
  openMenuBtn: document.getElementById("open-menu-btn"),
  closeMenuBtn: document.getElementById("close-menu-btn"),
  mobileMenu: document.getElementById("mobile-menu"),
  mobileOverlay: document.getElementById("mobile-overlay"),
};

/* 
   4. FONCTIONS DE RENDU (RENDER)
 */

/**
 * renderMainImage — Met à jour l'image principale de la galerie.
 * Lit : state.currentImageIndex
 */
function renderMainImage() {
  const img = PRODUCT.images[state.currentImageIndex];
  DOM.mainImage.src = img.mainUrl;
  DOM.mainImage.alt = img.alt;
  DOM.mainImage.dataset.index = state.currentImageIndex;
}

/**
 * renderThumbnails — Génère et injecte les 4 thumbnails dans le DOM.
 * Met en évidence la thumbnail active avec la classe CSS .thumb-active.
 * Appel : à l'init et à chaque changement d'image.
 */
function renderThumbnails() {
  if (!DOM.thumbnailsContainer) return;
  DOM.thumbnailsContainer.innerHTML = "";

  PRODUCT.images.forEach((img, index) => {
    /* Conteneur de la thumbnail */
    const wrapper = document.createElement("div");
    wrapper.className = "thumb-item relative overflow-hidden rounded-lg";

    /* Bordure orange si active, sinon transparente */
    if (index === state.currentImageIndex) {
      wrapper.classList.add("thumb-active");
    }

    /* Image de la thumbnail */
    const thumbImg = document.createElement("img");
    thumbImg.src = img.thumbUrl;
    thumbImg.alt = img.alt;
    thumbImg.className = "w-full aspect-square object-cover";

    /* Overlay blanc semi-transparent pour l'état actif */
    const overlay = document.createElement("div");
    overlay.className = "absolute inset-0 rounded-lg";
    if (index === state.currentImageIndex) {
      overlay.style.background = "rgba(255,255,255,0.5)";
    }

    wrapper.appendChild(thumbImg);
    wrapper.appendChild(overlay);

    /* Listener : changer d'image au clic */
    wrapper.addEventListener("click", () => changeGalleryImage(index));

    DOM.thumbnailsContainer.appendChild(wrapper);
  });
}

/**
 * renderLightboxThumbnails — Génère les thumbnails dans le lightbox.
 * Similaire à renderThumbnails mais dans le contexte du lightbox.
 */
function renderLightboxThumbnails() {
  DOM.lightboxThumbnails.innerHTML = "";

  PRODUCT.images.forEach((img, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "thumb-item relative overflow-hidden rounded-lg cursor-pointer";

    if (index === state.lightboxImageIndex) {
      wrapper.classList.add("thumb-active");
    }

    const thumbImg = document.createElement("img");
    thumbImg.src = img.thumbUrl;
    thumbImg.alt = img.alt;
    thumbImg.className = "w-full aspect-square object-cover";

    const overlay = document.createElement("div");
    overlay.className = "absolute inset-0 rounded-lg";
    if (index === state.lightboxImageIndex) {
      overlay.style.background = "rgba(255,255,255,0.5)";
    }

    wrapper.appendChild(thumbImg);
    wrapper.appendChild(overlay);

    wrapper.addEventListener("click", () => changeLightboxImage(index));

    DOM.lightboxThumbnails.appendChild(wrapper);
  });
}

/**
 * renderLightboxMainImage — Affiche l'image courante dans le lightbox.
 */
function renderLightboxMainImage() {
  const img = PRODUCT.images[state.lightboxImageIndex];
  DOM.lightboxMainImage.src = img.mainUrl;
  DOM.lightboxMainImage.alt = img.alt;
}

/**
 * renderQuantity — Affiche la quantité sélectionnée.
 
 */
function renderQuantity() {
  DOM.qtyDisplay.textContent = state.selectedQuantity;
}

/**
 * renderCartBadge — Affiche/masque le badge et met à jour son chiffre.
 
 */
function renderCartBadge() {
  /* Calcul du total d'articles dans le panier */
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  if (totalItems > 0) {
    DOM.cartBadge.textContent = totalItems;
    DOM.cartBadge.style.display = "flex";
  } else {
    DOM.cartBadge.style.display = "none";
  }
}

/**
 renderCartDropdown — Injecte le contenu du dropdown panier.
 */
function renderCartDropdown() {
  /* --- Panier vide --- */
  if (state.cart.length === 0) {
    DOM.cartBody.innerHTML = `
      <p class="text-blue-dgray font-bold text-center py-6">
        Your cart is empty.
      </p>
    `;
    return;
  }

  /* --- Panier rempli : on construit le HTML des articles --- */
  const itemsHTML = state.cart
    .map((item) => {
      const total = (item.price * item.quantity).toFixed(2);
      return `
        <div class="flex items-center gap-4 mb-5" data-item-id="${item.id}">
          <!-- Miniature de l'article -->
          <img
            src="${item.imageUrl}"
            alt="${item.name}"
            class="w-12 h-12 rounded-md object-cover flex-shrink-0"
          />

          <!-- Détails (nom, prix × quantité = total) -->
          <div class="flex-1 min-w-0">
            <p class="text-blue-dgray text-sm truncate">${item.name}</p>
            <p class="text-blue-dgray text-sm">
              $${item.price.toFixed(2)} x ${item.quantity}
              <span class="text-blue-vdark font-bold ml-1">$${total}</span>
            </p>
          </div>

          <!-- Bouton supprimer l'article -->
          <button
            class="cart-delete-btn text-blue-gray hover:text-red-500 transition-colors
                   flex-shrink-0"
            data-item-id="${item.id}"
            aria-label="Supprimer ${item.name} du panier"
          >
            <!-- Icône poubelle SVG inline -->
            <svg width="14" height="16" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 2.625V1.75C0 1.334.334 1 .75 1h3.5l.294-.584A.741.741 0 0 1 5.213 0h3.571a.75.75
                       0 0 1 .672.416L9.75 1h3.5c.416 0 .75.334.75.75v.875a.376.376 0 0 1-.375.375H.375A.376.376
                       0 0 1 0 2.625Zm13 1.75V14.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 1 14.5V4.375C1
                       4.169 1.169 4 1.375 4h11.25c.206 0 .375.169.375.375ZM4.5 6.5c0-.275-.225-.5-.5-.5s-.5.225-.5.5v7c0
                       .275.225.5.5.5s.5-.225.5-.5v-7Zm3 0c0-.275-.225-.5-.5-.5s-.5.225-.5.5v7c0 .275.225.5.5.5s.5-.225.5-.5v-7Zm3
                       0c0-.275-.225-.5-.5-.5s-.5.225-.5.5v7c0 .275.225.5.5.5s.5-.225.5-.5v-7Z"
                fill="currentColor" fill-rule="nonzero"/>
            </svg>
          </button>
        </div>
      `;
    })
    .join("");

  /* Injection HTML dans le dropdown */
  DOM.cartBody.innerHTML = `
    ${itemsHTML}
    <button
      id="checkout-btn"
      class="w-full bg-orange hover:bg-orange/80 text-white font-bold
             rounded-xl py-4 mt-2 transition-colors active:scale-95"
    >
      Checkout
    </button>
  `;

  /* Attacher les listeners sur les boutons "Supprimer" fraîchement injectés */
  DOM.cartBody.querySelectorAll(".cart-delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(btn.dataset.itemId));
  });

  /* Listener sur Checkout (feedback simple) */
  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", handleCheckout);
  }
}

/* 
   
   Fonctions qui mutent le state puis appellent les render correspondants.
 */

/**
 * changeGalleryImage — Change l'image affichée dans la galerie principale.
 * @param {number} index 
 */
function changeGalleryImage(index) {
  /* Clamp : on reste dans [0, images.length - 1] */
  state.currentImageIndex =
    (index + PRODUCT.images.length) % PRODUCT.images.length;

  renderMainImage();
  renderThumbnails();

  /* Synchronise le lightbox sur la même image si celui-ci est déjà ouvert */
  if (state.lightboxOpen) {
    state.lightboxImageIndex = state.currentImageIndex;
    renderLightboxMainImage();
    renderLightboxThumbnails();
  }
}

/**
 * changeLightboxImage — Change l'image dans le lightbox.
 * @param {number} index — Index dans PRODUCT.images
 */
function changeLightboxImage(index) {
  state.lightboxImageIndex =
    (index + PRODUCT.images.length) % PRODUCT.images.length;

  renderLightboxMainImage();
  renderLightboxThumbnails();
}

/**
 * openLightbox — Affiche le lightbox (desktop uniquement : ignoré sur mobile).
 */


function openLightbox() {
  /* Le lightbox n'est disponible que sur desktop (≥ 1024px) */
  if (window.innerWidth < 1024) return;

  state.lightboxImageIndex = state.currentImageIndex;
  state.lightboxOpen = true;

  DOM.lightboxOverlay.classList.remove("hidden");

  renderLightboxMainImage();
  renderLightboxThumbnails();

  /* Empêche le scroll du body derrière l'overlay */
  document.body.style.overflow = "hidden";
}

/**
 * closeLightbox — Ferme le lightbox et restaure le scroll.
 */
function closeLightbox() {
  state.lightboxOpen = false;
  DOM.lightboxOverlay.classList.add("hidden");
  document.body.style.overflow = "";
}

/**
 * increaseQuantity — Incrémente la quantité sélectionnée.
 */
function increaseQuantity() {
  state.selectedQuantity++;
  renderQuantity();
}

/**
 * decreaseQuantity — Décrémente la quantité (plancher : 0).
 */
function decreaseQuantity() {
  if (state.selectedQuantity > 0) {
    state.selectedQuantity--;
    renderQuantity();
  }
}

/**
 addToCart — Ajoute (ou met à jour) le produit dans le panier.
 */
function addToCart() {

  if (state.selectedQuantity === 0) {
    DOM.addToCartBtn.classList.add("opacity-70");
    setTimeout(() => DOM.addToCartBtn.classList.remove("opacity-70"), 300);
    return;
  }

  /* Recherche d'un article existant dans le panier */
  const existingIndex = state.cart.findIndex(
    (item) => item.id === PRODUCT.id
  );

  if (existingIndex !== -1) {
    /* Article déjà présent → on additionne les quantités */
    state.cart[existingIndex].quantity += state.selectedQuantity;
  } else {
    /* Nouvel article → on le pousse dans le tableau */
    state.cart.push({
      id: PRODUCT.id,
      name: PRODUCT.name,
      price: PRODUCT.price,
      imageUrl: PRODUCT.images[0].thumbUrl,
      quantity: state.selectedQuantity,
    });
  }

  /* Réinitialise le sélecteur de quantité */
  state.selectedQuantity = 0;
  renderQuantity();

  /* Met à jour le badge et le dropdown */
  renderCartBadge();

  /* Feedback : ouvre le panier automatiquement pour confirmer l'ajout */
  openCartDropdown();
}

/**
 * removeFromCart — Supprime un article du panier par son id.
 * @param {string} itemId — Identifiant de l'article à retirer
 */
function removeFromCart(itemId) {
  state.cart = state.cart.filter((item) => item.id !== itemId);
  renderCartBadge();
  renderCartDropdown();
}

/**
 * openCartDropdown — Affiche le dropdown panier et rafraîchit son contenu.
 */
function openCartDropdown() {
  state.cartOpen = true;
  DOM.cartDropdown.classList.remove("hidden");
  DOM.cartToggleBtn.setAttribute("aria-expanded", "true");
  renderCartDropdown();
}

/**
 * closeCartDropdown — Masque le dropdown panier.
 */
function closeCartDropdown() {
  state.cartOpen = false;
  DOM.cartDropdown.classList.add("hidden");
  DOM.cartToggleBtn.setAttribute("aria-expanded", "false");
}

/**
 * toggleCartDropdown — Bascule l'état ouvert/fermé du panier.
 */
function toggleCartDropdown() {
  if (state.cartOpen) {
    closeCartDropdown();
  } else {
    openCartDropdown();
  }
}

/**
 openMobileMenu — Affiche le menu latéral mobile avec overlay.
 */
function openMobileMenu() {
  state.mobileMenuOpen = true;
  DOM.mobileMenu.classList.remove("translate-x-[-100%]");
  DOM.mobileOverlay.classList.remove("hidden");
  /* Légère attente pour la transition CSS */
  requestAnimationFrame(() => {
    DOM.mobileOverlay.style.opacity = "1";
  });
  document.body.style.overflow = "hidden";
}

/**
 closeMobileMenu — Masque le menu mobile et l'overlay.
 */
function closeMobileMenu() {
  state.mobileMenuOpen = false;
  DOM.mobileMenu.classList.add("translate-x-[-100%]");
  DOM.mobileOverlay.style.opacity = "0";
  setTimeout(() => {
    DOM.mobileOverlay.classList.add("hidden");
  }, 300); /* Correspond à la durée de la transition */
  document.body.style.overflow = "";
}

/**
 * handleCheckout — Placeholder du processus de paiement.
 
 */
function handleCheckout() {
  alert("Merci pour votre achat ! (simulation)");
  state.cart = [];
  renderCartBadge();
  closeCartDropdown();
}

/* 
   6. ÉVÉNEMENTS — Centralise tous les addEventListener.
 */

/**
 * bindEvents — Attache tous les écouteurs d'événements.
 */
function bindEvents() {
  /* Galerie mobile : flèches précédent / suivant */
  DOM.prevBtnMobile.addEventListener("click", () =>
    changeGalleryImage(state.currentImageIndex - 1)
  );
  DOM.nextBtnMobile.addEventListener("click", () =>
    changeGalleryImage(state.currentImageIndex + 1)
  );

  /* Image principale : ouvre le lightbox sur desktop */
  DOM.mainImage.addEventListener("click", openLightbox);

  /* Lightbox : fermeture, flèches */
  DOM.lightboxCloseBtn.addEventListener("click", closeLightbox);
  DOM.lightboxPrevBtn.addEventListener("click", () =>
    changeLightboxImage(state.lightboxImageIndex - 1)
  );
  DOM.lightboxNextBtn.addEventListener("click", () =>
    changeLightboxImage(state.lightboxImageIndex + 1)
  );

  /* Ferme le lightbox si clic en dehors de la modale (sur l'overlay sombre) */
  DOM.lightboxOverlay.addEventListener("click", (e) => {
    if (e.target === DOM.lightboxOverlay) closeLightbox();
  });

  /* Sélecteur de quantité */
  DOM.qtyDecreaseBtn.addEventListener("click", decreaseQuantity);
  DOM.qtyIncreaseBtn.addEventListener("click", increaseQuantity);

  /* Bouton "Add to cart" */
  DOM.addToCartBtn.addEventListener("click", addToCart);

  /* Toggle dropdown panier */
  DOM.cartToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation(); /* évite la propagation vers document */
    toggleCartDropdown();
  });

  /* Fermeture du panier au clic en dehors */
  document.addEventListener("click", (e) => {
    if (
      state.cartOpen &&
      !DOM.cartDropdown.contains(e.target) &&
      !DOM.cartToggleBtn.contains(e.target)
    ) {
      closeCartDropdown();
    }
  });

  /* Menu mobile */
  DOM.openMenuBtn.addEventListener("click", openMobileMenu);
  DOM.closeMenuBtn.addEventListener("click", closeMobileMenu);
  DOM.mobileOverlay.addEventListener("click", closeMobileMenu);

  /* Fermeture via touche Escape */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.lightboxOpen) closeLightbox();
      if (state.cartOpen) closeCartDropdown();
      if (state.mobileMenuOpen) closeMobileMenu();
    }
  });

  /* Swipe mobile sur l'image principale */
  let touchStartX = 0;
  DOM.mainImage.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
  });
  DOM.mainImage.addEventListener("touchend", (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    const THRESHOLD = 50; /* pixels minimum pour déclencher un swipe */
    if (delta > THRESHOLD) {
      changeGalleryImage(state.currentImageIndex - 1); /* swipe droite → précédent */
    } else if (delta < -THRESHOLD) {
      changeGalleryImage(state.currentImageIndex + 1); /* swipe gauche → suivant */
    }
  });
}

/* 
   INITIALISATION — Point d'entrée unique de l'application.
 */

/**
 * init — Lance l'application :
 */
function init() {
  /* Rendu de l'image principale et des thumbnails */
  renderMainImage();
  renderThumbnails();

  /* Rendu initial du panier (état vide) */
  renderCartDropdown();
  renderCartBadge();

  /* Rendu de la quantité initiale (0) */
  renderQuantity();

  /* Attachment de tous les listeners */
  bindEvents();

  console.log("✅ Sneakers App initialisée avec succès.");
}

/* Lance l'application une fois le DOM entièrement chargé */
document.addEventListener("DOMContentLoaded", init);
