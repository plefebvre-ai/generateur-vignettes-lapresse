const MAX_SLIDES = 6;
    const slidesList = document.getElementById('slidesList');
    const slideCountSelect = document.getElementById('slideCountSelect');
    const thumbnailsStrip = document.getElementById('thumbnailsStrip');
    const thumbTrashZone = document.getElementById('thumbTrashZone');
    const addSlideBtn = document.getElementById('addSlideBtn');
    const exportAllBtn = document.getElementById('exportAllBtn');

    const aideMemoireBtn = document.getElementById('aideMemoireBtn');
    const aideMemoirePanel = document.getElementById('aideMemoirePanel');

    const externalLinkBtn = document.getElementById('externalLinkBtn');
    const menuOverlay = document.getElementById('menuOverlay');
    const btnGoVignettes = document.getElementById('btnGoVignettes');
    const btnGoPinterest = document.getElementById('btnGoPinterest');
    const btnGoCarrousel = document.getElementById('btnGoCarrousel');

    // Déclencheur console Poupoune
    window.BonjourPoupoune = function () {
        console.log('%cBonjour ! Poupoune est prête pour tes bricolages JS, jQuery, JSON, CSS, HTML, VS Code et After Effects.', 'color: #E1001A; font-weight: bold; font-size: 13px;');
    };

    // État global synchronisé pour la couleur de tous les intertitres (Texte & Texte/image)
    let globalIntertitreColor = 'rouge';

    function setGlobalIntertitreColor(color) {
        const validColors = ['rouge', 'blanc', 'noir'];
        globalIntertitreColor = validColors.includes(color) ? color : 'rouge';

        document.querySelectorAll('.intertitre-color-radio').forEach((radio) => {
            radio.checked = radio.value === globalIntertitreColor;
        });

        document.querySelectorAll('.preview-container.template-texte, .preview-container.template-texte-image').forEach((preview) => {
            preview.classList.remove('intertitre-rouge', 'intertitre-blanc', 'intertitre-noir');
            preview.classList.add(`intertitre-${globalIntertitreColor}`);
        });
    }

    // Liste ordonnée des modèles de canevas disponibles dans le dropdown
    const TEMPLATE_OPTIONS = [
        { value: 'titre', label: 'Titre' },
        { value: 'lead', label: 'Chapeau' },
        { value: 'texte_image', label: 'Texte/image' },
        { value: 'texte', label: 'Texte' },
        { value: 'image', label: 'Image' },
        { value: 'quote', label: 'Quote' },
        { value: 'graphique', label: 'Graphique', disabled: true }
    ];

    const THUMBNAIL_PRESETS = {
        none: { img: '', journaliste: '', agence: '' },
        lapresse: { img: 'images/logo.png', journaliste: '', agence: '' },
        antoine_paquette: { img: 'images/auteur_antoinep.webp', journaliste: 'Antoine Paquette', agence: 'Journaliste, La Presse' },
        fannie_arcand: { img: 'images/auteur_fanniea.webp', journaliste: 'Fannie Arcand', agence: 'Journaliste, La Presse' },
        lina_heckenast: { img: 'images/logo.png', journaliste: 'Lina Heckenast', agence: 'Journaliste, La Presse' },
        milik_belanger: { img: 'images/logo.png', journaliste: 'Milik Bélanger-Sévigny', agence: 'Journaliste, La Presse' },
        alice_fournier: { img: 'images/logo.png', journaliste: 'Alice Fournier', agence: 'Journaliste, La Presse' }
    };

    function isLockedTitleSlide(workspace) {
        return Number(workspace.dataset.slide) === 1;
    }

    function getDefaultTemplateForSlide(slideIndex) {
        if (slideIndex === 1) return 'titre';
        if (slideIndex === 2) return 'lead';
        return 'texte';
    }

    function getTemplateLabel(templateKey) {
        const found = TEMPLATE_OPTIONS.find((opt) => opt.value === templateKey);
        return found ? found.label : templateKey;
    }

    // Ouverture / fermeture du panneau Aide-mémoire
    aideMemoireBtn.addEventListener('click', () => {
        const isOpen = aideMemoirePanel.classList.toggle('is-visible');
        aideMemoireBtn.classList.toggle('is-open', isOpen);
        aideMemoireBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && aideMemoirePanel.classList.contains('is-visible')) {
            aideMemoirePanel.classList.remove('is-visible');
            aideMemoireBtn.classList.remove('is-open');
            aideMemoireBtn.setAttribute('aria-expanded', 'false');
        }
    });

    // Dynamic Text Formatter : surligné (==...==), italique (_..._), exposant (*...*), indice (-...-) et rouge (#...#)
    const dynamicFormatterRules = [
        { id: 'highlight', regex: /==([^=]+)==/g, template: '<mark class="surlignage">$1</mark>' },
        { id: 'italic', regex: /_([^_]+)_/g, template: '<i>$1</i>' },
        { id: 'superscript', regex: /\*([^*]+)\*/g, template: '<sup class="text-sup">$1</sup>' },
        { id: 'subscript', regex: /(^|\s)-([^-]+)-(?=\s|$|[.,!?;:])/g, template: '$1<sub class="text-sub">$2</sub>' },
        { id: 'rouge', regex: /#([^#]+)#/g, template: '<span class="text-rouge">$1</span>' }
    ];

    function applyDynamicTextFormatter(rawText, rules = dynamicFormatterRules) {
        if (!rawText) return '';
        return rules.reduce((formatted, rule) => {
            return formatted.replace(rule.regex, rule.template);
        }, rawText);
    }

    function toggleMenu() {
        const isOpen = menuOverlay.classList.toggle('open');
        externalLinkBtn.classList.toggle('is-active', isOpen);
    }

    externalLinkBtn.addEventListener('click', toggleMenu);

    if (btnGoVignettes) {
        btnGoVignettes.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }

    if (btnGoPinterest) {
        btnGoPinterest.addEventListener('click', () => {
            window.location.href = 'pinterest.html';
        });
    }

    if (btnGoCarrousel) {
        btnGoCarrousel.addEventListener('click', () => {
            menuOverlay.classList.remove('open');
            externalLinkBtn.classList.remove('is-active');
        });
    }

    // Fonction réutilisable d'exportation PNG d'une slide donnée
    async function exportSingleSlide(previewContainer, slideIndex, totalSlides) {
        if (typeof html2canvas === 'undefined') {
            throw new Error("La librairie html2canvas.min.js est introuvable. Vérifiez sa présence dans le dossier de l'application.");
        }

        if (document.fonts) {
            await document.fonts.ready;
        }

        previewContainer.style.borderRadius = '0px';

        try {
            const canvas = await html2canvas(previewContainer, {
                useCORS: true,
                scale: 2.15,
                logging: false,
                ignoreElements: (element) => {
                    if (element.classList.contains('bg-image') && (!element.src || element.src === '' || window.getComputedStyle(element).display === 'none')) {
                        return true;
                    }
                    return false;
                }
            });

            previewContainer.style.borderRadius = '7px';

            const link = document.createElement('a');
            link.download = `carrousel-lapresse-slide-${slideIndex}-sur-${totalSlides}.png`;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            previewContainer.style.borderRadius = '7px';
            throw err;
        }
    }

    // =========================================================================
    // CONSTRUCTEURS INDÉPENDANTS DES MODÈLES DE CANEVAS
    // =========================================================================

    // 1. MODÈLE : TITRE
    function buildTitreTemplate({ slideIndex, controlsMount, previewContainer }) {
        previewContainer.className = 'preview-container template-titre align-haut';
        previewContainer.style.backgroundColor = '';

        controlsMount.innerHTML = `
            <!-- Box 1 : Surtitre + Titre -->
            <div class="field-group-box">
                <label for="titre-surtitre-${slideIndex}">Surtitre :</label>
                <input type="text" id="titre-surtitre-${slideIndex}" class="surtitre-input" placeholder="Facultatif">

                <div class="title-field-wrapper">
                    <label for="titre-text-${slideIndex}">Titre :</label>
                    <textarea id="titre-text-${slideIndex}" class="text-input" rows="3" placeholder="Entrez le titre ici..."></textarea>
                </div>
            </div>

            <!-- Box 2 : Thumbnail + Journaliste + Agence -->
            <div class="field-group-box">
                <label for="titre-thumb-${slideIndex}">Thumbnail :</label>
                <select id="titre-thumb-${slideIndex}" class="thumbnail-select">
                    <option value="none" selected>Aucune</option>
                    <option value="lapresse">La Presse</option>
                    <option value="antoine_paquette">Antoine Paquette</option>
                    <option value="fannie_arcand">Fannie Arcand</option>
                    <option value="lina_heckenast">Lina Heckenast</option>
                    <option value="milik_belanger">Milik Bélanger-Sévigny</option>
                    <option value="alice_fournier">Alice Fournier</option>
                </select>

                <label for="titre-journaliste-${slideIndex}">Journaliste :</label>
                <input type="text" id="titre-journaliste-${slideIndex}" class="journaliste-input" placeholder="Prénom Nom">

                <label for="titre-agence-${slideIndex}">Agence :</label>
                <input type="text" id="titre-agence-${slideIndex}" class="agence-input" placeholder="Journaliste, La Presse">
            </div>

            <!-- Box 3 : Alignement vertical du bloc infoTitre -->
            <div class="field-group-box">
                <label>Alignement :</label>
                <div class="image-layout-radios" style="margin-bottom: 0;">
                    <label class="radio-option-label">
                        <input type="radio" name="titreAlign-${slideIndex}" value="haut" checked>
                        <span>Haut</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" name="titreAlign-${slideIndex}" value="centre">
                        <span>Centre</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" name="titreAlign-${slideIndex}" value="bas">
                        <span>Bas</span>
                    </label>
                </div>
            </div>

            <!-- Box 4 : Image + Zoom -->
            <div class="field-group-box">
                <label>Image :</label>

                <label for="titre-upload-${slideIndex}" class="file-upload-btn">Choisir un fichier</label>
                <input type="file" id="titre-upload-${slideIndex}" class="image-upload" accept="image/jpeg, image/png, image/webp" style="display: none;">
                <div class="file-name-display"></div>

                <div class="zoom-controls-wrapper">
                    <label for="titre-zoom-${slideIndex}">Zoom de l'image (<span class="zoom-value-display">100%</span>) :</label>
                    <input type="range" id="titre-zoom-${slideIndex}" class="zoom-slider" min="10" max="250" value="100" step="1">
                </div>
            </div>

            <!-- Box 5 : Bas de vignettes + Crédits photo -->
            <div class="field-group-box">
                <label for="titre-bas-${slideIndex}">Bas de vignettes :</label>
                <input type="text" id="titre-bas-${slideIndex}" class="bas-vignettes-input" placeholder="Légende facultative">

                <label for="titre-credits-${slideIndex}">Crédits photo :</label>
                <input type="text" id="titre-credits-${slideIndex}" class="credits-photo-input" placeholder="Crédits photo agence">
            </div>
        `;

        previewContainer.innerHTML = `
            <div class="titre-image-frame">
                <img class="bg-image" alt="Fond">
            </div>
            <div class="titre-bottom-gradient"></div>
            <div class="titre-text-box info-titre">
                <span class="titre-surtitre-output"></span>
                <div class="titre-lines-container"></div>
                <div class="titre-credits-row">
                    <img class="titre-credits-thumbnail" alt="Thumbnail">
                    <div class="titre-credits-box">
                        <div class="titre-journaliste-output"></div>
                        <div class="titre-agence-output"></div>
                    </div>
                </div>
            </div>
            <div class="footer-meta-box">
                <div class="bas-vignettes-output"></div>
                <div class="credits-photo-output"></div>
            </div>
        `;

        const surtitreInput = controlsMount.querySelector('.surtitre-input');
        const textInput = controlsMount.querySelector('.text-input');
        const thumbnailSelect = controlsMount.querySelector('.thumbnail-select');
        const journalisteInput = controlsMount.querySelector('.journaliste-input');
        const agenceInput = controlsMount.querySelector('.agence-input');
        const alignRadios = controlsMount.querySelectorAll(`input[name="titreAlign-${slideIndex}"]`);
        const basVignettesInput = controlsMount.querySelector('.bas-vignettes-input');
        const creditsPhotoInput = controlsMount.querySelector('.credits-photo-input');
        const imageUpload = controlsMount.querySelector('.image-upload');
        const fileNameDisplay = controlsMount.querySelector('.file-name-display');
        const zoomSlider = controlsMount.querySelector('.zoom-slider');
        const zoomValueDisplay = controlsMount.querySelector('.zoom-value-display');

        const bgImage = previewContainer.querySelector('.bg-image');
        const textBox = previewContainer.querySelector('.titre-text-box');
        const surtitreOutput = previewContainer.querySelector('.titre-surtitre-output');
        const titleLinesContainer = previewContainer.querySelector('.titre-lines-container');
        const creditsRow = previewContainer.querySelector('.titre-credits-row');
        const creditsThumbnail = previewContainer.querySelector('.titre-credits-thumbnail');
        const creditsBox = previewContainer.querySelector('.titre-credits-box');
        const journalisteOutput = previewContainer.querySelector('.titre-journaliste-output');
        const agenceOutput = previewContainer.querySelector('.titre-agence-output');
        const footerMetaBox = previewContainer.querySelector('.footer-meta-box');
        const basVignettesOutput = previewContainer.querySelector('.bas-vignettes-output');
        const creditsPhotoOutput = previewContainer.querySelector('.credits-photo-output');

        let isDragging = false;
        let startX = 0, startY = 0;
        let currentX = 0, currentY = 0;
        let zoomLevel = 1;

        function getSelectedAlign() {
            const checked = controlsMount.querySelector(`input[name="titreAlign-${slideIndex}"]:checked`);
            return checked ? checked.value : 'haut';
        }

        function updateLayout() {
            const align = getSelectedAlign();
            previewContainer.classList.remove('align-haut', 'align-centre', 'align-bas');
            previewContainer.classList.add(`align-${align}`);

            if (align === 'bas') {
                const isFooterVisible = footerMetaBox.style.display !== 'none' && footerMetaBox.offsetHeight > 0;
                if (isFooterVisible) {
                    const bottomOffset = footerMetaBox.offsetHeight + 12 + 28;
                    textBox.style.bottom = `${Math.round(bottomOffset * 10) / 10}px`;
                } else {
                    textBox.style.bottom = '47.3px';
                }
                textBox.style.top = 'auto';
            } else {
                textBox.style.top = '';
                textBox.style.bottom = '';
            }
        }

        function applyImageTransform() {
            bgImage.style.transform = `translate(-50%, -50%) translate(${currentX}px, ${currentY}px) scale(${zoomLevel})`;
        }

        function updateText() {
            const surtitreText = surtitreInput.value.replace(/'/g, '’');
            if (surtitreText.trim() !== "") {
                surtitreOutput.style.display = "inline-block";
                surtitreOutput.innerHTML = applyDynamicTextFormatter(surtitreText);
            } else {
                surtitreOutput.style.display = "none";
            }

            const titleText = textInput.value.replace(/'/g, '’');
            titleLinesContainer.innerHTML = '';

            if (titleText.trim() !== "") {
                const lines = titleText.split('\n');
                lines.forEach((line, index) => {
                    const pDiv = document.createElement('div');
                    pDiv.className = 'titre-paragraph';

                    const lineSpan = document.createElement('span');
                    lineSpan.className = 'titre-line';

                    const textSpan = document.createElement('span');
                    textSpan.className = 'titre-text';
                    textSpan.innerHTML = applyDynamicTextFormatter(line);

                    if (index === lines.length - 1) {
                        const cursorSpan = document.createElement('span');
                        cursorSpan.className = 'titre-cursor-l';
                        cursorSpan.textContent = 'l';
                        textSpan.appendChild(cursorSpan);
                    }

                    lineSpan.appendChild(textSpan);
                    pDiv.appendChild(lineSpan);
                    titleLinesContainer.appendChild(pDiv);
                });
            }

            const preset = THUMBNAIL_PRESETS[thumbnailSelect.value] || THUMBNAIL_PRESETS.none;
            const hasThumbnail = Boolean(preset.img);

            if (hasThumbnail) {
                creditsThumbnail.src = preset.img;
                creditsThumbnail.style.display = "block";
            } else {
                creditsThumbnail.removeAttribute('src');
                creditsThumbnail.style.display = "none";
            }

            const journalisteText = journalisteInput.value.replace(/'/g, '’');
            const agenceText = agenceInput.value.replace(/'/g, '’');
            const hasJournaliste = journalisteText.trim() !== "";
            const hasAgence = agenceText.trim() !== "";
            const hasCreditsText = hasJournaliste || hasAgence;

            journalisteOutput.style.display = hasJournaliste ? "block" : "none";
            journalisteOutput.innerHTML = hasJournaliste ? applyDynamicTextFormatter(journalisteText) : "";

            agenceOutput.style.display = hasAgence ? "block" : "none";
            agenceOutput.innerHTML = hasAgence ? applyDynamicTextFormatter(agenceText) : "";

            creditsBox.style.display = hasCreditsText ? "block" : "none";
            creditsRow.style.display = (hasThumbnail || hasCreditsText) ? "flex" : "none";

            const basVignettesText = basVignettesInput.value.replace(/'/g, '’');
            const creditsPhotoText = creditsPhotoInput.value.replace(/'/g, '’');
            const hasBasVignettes = basVignettesText.trim() !== "";
            const hasCreditsPhoto = creditsPhotoText.trim() !== "";

            basVignettesOutput.style.display = hasBasVignettes ? "block" : "none";
            basVignettesOutput.innerHTML = hasBasVignettes ? applyDynamicTextFormatter(basVignettesText) : "";

            creditsPhotoOutput.style.display = hasCreditsPhoto ? "block" : "none";
            creditsPhotoOutput.innerHTML = hasCreditsPhoto ? applyDynamicTextFormatter(creditsPhotoText) : "";
            previewContainer.classList.toggle('has-credits-photo', hasCreditsPhoto);

            footerMetaBox.style.display = (hasBasVignettes || hasCreditsPhoto) ? "flex" : "none";
            updateLayout();
        }

        function getState() {
            const imgSrc = bgImage.getAttribute('src') || '';
            return {
                surtitre: surtitreInput.value,
                text: textInput.value,
                thumbnail: thumbnailSelect.value,
                journaliste: journalisteInput.value,
                agence: agenceInput.value,
                align: getSelectedAlign(),
                basVignettes: basVignettesInput.value,
                creditsPhoto: creditsPhotoInput.value,
                imageSrc: imgSrc,
                hasImage: Boolean(imgSrc) && bgImage.style.display !== 'none',
                fileName: fileNameDisplay.textContent,
                zoom: zoomSlider.value,
                currentX,
                currentY
            };
        }

        function setState(state) {
            if (!state) return;
            surtitreInput.value = state.surtitre || '';
            textInput.value = state.text || '';
            thumbnailSelect.value = state.thumbnail || 'none';
            journalisteInput.value = state.journaliste || '';
            agenceInput.value = state.agence || '';
            basVignettesInput.value = state.basVignettes || '';
            creditsPhotoInput.value = state.creditsPhoto || '';

            const targetAlign = state.align || 'haut';
            alignRadios.forEach((radio) => {
                radio.checked = radio.value === targetAlign;
            });

            if (state.hasImage && state.imageSrc) {
                bgImage.src = state.imageSrc;
                bgImage.style.display = 'block';
                fileNameDisplay.textContent = state.fileName || '';
                previewContainer.classList.add('has-image');
                currentX = Number(state.currentX) || 0;
                currentY = Number(state.currentY) || 0;
                zoomSlider.value = state.zoom !== undefined ? state.zoom : 100;
                zoomLevel = Number(zoomSlider.value) / 100;
                zoomValueDisplay.textContent = `${zoomSlider.value}%`;
                applyImageTransform();
            } else {
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                fileNameDisplay.textContent = '';
                previewContainer.classList.remove('has-image');
                currentX = 0;
                currentY = 0;
                zoomSlider.value = 100;
                zoomLevel = 1;
                zoomValueDisplay.textContent = '100%';
            }

            updateText();
        }

        alignRadios.forEach((radio) => radio.addEventListener('change', updateLayout));
        thumbnailSelect.addEventListener('change', () => {
            const preset = THUMBNAIL_PRESETS[thumbnailSelect.value] || THUMBNAIL_PRESETS.none;
            journalisteInput.value = preset.journaliste;
            agenceInput.value = preset.agence;
            updateText();
        });
        textInput.addEventListener('input', updateText);
        surtitreInput.addEventListener('input', updateText);
        journalisteInput.addEventListener('input', updateText);
        agenceInput.addEventListener('input', updateText);
        basVignettesInput.addEventListener('input', updateText);
        creditsPhotoInput.addEventListener('input', updateText);

        zoomSlider.addEventListener('input', () => {
            zoomLevel = zoomSlider.value / 100;
            zoomValueDisplay.textContent = `${zoomSlider.value}%`;
            applyImageTransform();
        });

        imageUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                fileNameDisplay.textContent = file.name;
                previewContainer.classList.add('has-image');
                const reader = new FileReader();
                reader.onload = (ev) => {
                    bgImage.src = ev.target.result;
                    bgImage.style.display = 'block';
                    currentX = 0;
                    currentY = 0;
                    zoomLevel = 1;
                    zoomSlider.value = 100;
                    zoomValueDisplay.textContent = '100%';
                    applyImageTransform();
                };
                reader.readAsDataURL(file);
            } else {
                fileNameDisplay.textContent = '';
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                previewContainer.classList.remove('has-image');
            }
        });

        bgImage.addEventListener('mousedown', (e) => {
            if (bgImage.style.display === 'none' || !bgImage.getAttribute('src')) return;
            isDragging = true;
            startX = e.clientX - currentX;
            startY = e.clientY - currentY;
            e.preventDefault();
        });

        const onMouseMove = (e) => {
            if (!isDragging) return;
            currentX = e.clientX - startX;
            currentY = e.clientY - startY;
            applyImageTransform();
        };
        const onMouseUp = () => { isDragging = false; };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        updateLayout();

        return {
            updateLayout,
            getState,
            setState,
            cleanup: () => {
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
            }
        };
    }

    // 2. MODÈLE : CHAPEAU (anciennement Lead)
    function buildLeadTemplate({ slideIndex, controlsMount, previewContainer }) {
        previewContainer.className = 'preview-container template-lead theme-noir img-pos-off';
        previewContainer.style.backgroundColor = '';

        controlsMount.innerHTML = `
            <!-- Box 1 : Chapeau -->
            <div class="field-group-box">
                <label for="lead-input-${slideIndex}">Chapeau :</label>
                <textarea id="lead-input-${slideIndex}" class="lead-input" rows="5" placeholder="Entrez le chapeau ici..."></textarea>
            </div>

            <!-- Box 2 : Image + Positionnement + Zoom -->
            <div class="field-group-box">
                <label>Image :</label>

                <label for="lead-img-pos-${slideIndex}">Positionnement :</label>
                <select id="lead-img-pos-${slideIndex}" class="image-position-select">
                    <option value="off" selected>Off</option>
                    <option value="haut">Haut</option>
                    <option value="bas">Bas</option>
                </select>

                <label for="lead-upload-${slideIndex}" class="file-upload-btn" style="margin-top: 12px;">Choisir un fichier</label>
                <input type="file" id="lead-upload-${slideIndex}" class="image-upload" accept="image/jpeg, image/png, image/webp" style="display: none;">
                <div class="file-name-display"></div>

                <div class="zoom-controls-wrapper">
                    <label for="lead-zoom-${slideIndex}">Zoom de l'image (<span class="zoom-value-display">100%</span>) :</label>
                    <input type="range" id="lead-zoom-${slideIndex}" class="zoom-slider" min="10" max="250" value="100" step="1">
                </div>
            </div>

            <!-- Box 3 : Coloration -->
            <div class="field-group-box">
                <label for="lead-color-${slideIndex}">Coloration :</label>
                <select id="lead-color-${slideIndex}" class="coloration-select">
                    <option value="noir" selected>Noir</option>
                    <option value="blanc">Blanc</option>
                </select>
            </div>

            <!-- Box 4 : Bas de vignettes + Crédits photo -->
            <div class="field-group-box">
                <label for="lead-bas-${slideIndex}">Bas de vignettes :</label>
                <input type="text" id="lead-bas-${slideIndex}" class="bas-vignettes-input" placeholder="Légende facultative">

                <label for="lead-credits-${slideIndex}">Crédits photo :</label>
                <input type="text" id="lead-credits-${slideIndex}" class="credits-photo-input" placeholder="Crédits photo agence">
            </div>
        `;

        previewContainer.innerHTML = `
            <div class="lead-image-frame">
                <img class="bg-image" alt="Fond">
            </div>
            <div class="titre-bottom-gradient"></div>
            <div class="lead-text-box">
                <div class="lead-output"></div>
            </div>
            <div class="footer-meta-box">
                <div class="bas-vignettes-output"></div>
                <div class="credits-photo-output"></div>
            </div>
        `;

        const colorationSelect = controlsMount.querySelector('.coloration-select');
        const imagePositionSelect = controlsMount.querySelector('.image-position-select');
        const leadInput = controlsMount.querySelector('.lead-input');
        const basVignettesInput = controlsMount.querySelector('.bas-vignettes-input');
        const creditsPhotoInput = controlsMount.querySelector('.credits-photo-input');
        const imageUpload = controlsMount.querySelector('.image-upload');
        const fileNameDisplay = controlsMount.querySelector('.file-name-display');
        const zoomSlider = controlsMount.querySelector('.zoom-slider');
        const zoomValueDisplay = controlsMount.querySelector('.zoom-value-display');

        const imageFrame = previewContainer.querySelector('.lead-image-frame');
        const bgImage = previewContainer.querySelector('.bg-image');
        const textBox = previewContainer.querySelector('.lead-text-box');
        const leadOutput = previewContainer.querySelector('.lead-output');
        const footerMetaBox = previewContainer.querySelector('.footer-meta-box');
        const basVignettesOutput = previewContainer.querySelector('.bas-vignettes-output');
        const creditsPhotoOutput = previewContainer.querySelector('.credits-photo-output');

        let isDragging = false;
        let startX = 0, startY = 0;
        let currentX = 0, currentY = 0;
        let zoomLevel = 1;

        function applyImageTransform() {
            bgImage.style.transform = `translate(-50%, -50%) translate(${currentX}px, ${currentY}px) scale(${zoomLevel})`;
        }

        function updateColoration() {
            const isNoir = colorationSelect.value === 'noir';
            previewContainer.classList.toggle('theme-noir', isNoir);
            previewContainer.classList.toggle('theme-blanc', !isNoir);
        }

        function updateLayout() {
            const pos = imagePositionSelect.value;
            previewContainer.classList.remove('img-pos-off', 'img-pos-haut', 'img-pos-bas');
            previewContainer.classList.add(`img-pos-${pos}`);

            if (pos === 'bas') {
                const containerRect = previewContainer.getBoundingClientRect();
                let anchorBottom = textBox.offsetTop + textBox.offsetHeight;

                if (containerRect.height > 0 && leadOutput.offsetHeight > 0) {
                    const rect = leadOutput.getBoundingClientRect();
                    anchorBottom = rect.bottom - containerRect.top;
                } else if (leadOutput.offsetHeight === 0) {
                    anchorBottom = 60;
                }

                imageFrame.style.top = `${Math.round((anchorBottom + 40) * 10) / 10}px`;
            } else {
                imageFrame.style.top = '';
            }
        }

        function updateText() {
            const leadText = leadInput.value.replace(/'/g, '’');
            if (leadText.trim() !== "") {
                leadOutput.innerHTML = leadText.split('\n').map((l) => applyDynamicTextFormatter(l)).join('<br>');
                leadOutput.style.display = "block";
            } else {
                leadOutput.innerHTML = "";
                leadOutput.style.display = "none";
            }

            const basText = basVignettesInput.value.replace(/'/g, '’');
            const creditsText = creditsPhotoInput.value.replace(/'/g, '’');
            const hasBas = basText.trim() !== "";
            const hasCredits = creditsText.trim() !== "";

            basVignettesOutput.style.display = hasBas ? "block" : "none";
            basVignettesOutput.innerHTML = hasBas ? applyDynamicTextFormatter(basText) : "";

            creditsPhotoOutput.style.display = hasCredits ? "block" : "none";
            creditsPhotoOutput.innerHTML = hasCredits ? applyDynamicTextFormatter(creditsText) : "";
            previewContainer.classList.toggle('has-credits-photo', hasCredits);

            footerMetaBox.style.display = (hasBas || hasCredits) ? "flex" : "none";
            updateLayout();
        }

        function getState() {
            const imgSrc = bgImage.getAttribute('src') || '';
            return {
                lead: leadInput.value,
                imagePosition: imagePositionSelect.value,
                coloration: colorationSelect.value,
                basVignettes: basVignettesInput.value,
                creditsPhoto: creditsPhotoInput.value,
                imageSrc: imgSrc,
                hasImage: Boolean(imgSrc) && bgImage.style.display !== 'none',
                fileName: fileNameDisplay.textContent,
                zoom: zoomSlider.value,
                currentX,
                currentY
            };
        }

        function setState(state) {
            if (!state) return;
            leadInput.value = state.lead || '';
            imagePositionSelect.value = state.imagePosition || 'off';
            colorationSelect.value = state.coloration || 'noir';
            basVignettesInput.value = state.basVignettes || '';
            creditsPhotoInput.value = state.creditsPhoto || '';

            if (state.hasImage && state.imageSrc) {
                bgImage.src = state.imageSrc;
                bgImage.style.display = 'block';
                fileNameDisplay.textContent = state.fileName || '';
                imageFrame.style.backgroundColor = '#E1001A';
                currentX = Number(state.currentX) || 0;
                currentY = Number(state.currentY) || 0;
                zoomSlider.value = state.zoom !== undefined ? state.zoom : 100;
                zoomLevel = Number(zoomSlider.value) / 100;
                zoomValueDisplay.textContent = `${zoomSlider.value}%`;
                applyImageTransform();
            } else {
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                fileNameDisplay.textContent = '';
                currentX = 0;
                currentY = 0;
                zoomSlider.value = 100;
                zoomLevel = 1;
                zoomValueDisplay.textContent = '100%';
            }

            updateColoration();
            updateText();
        }

        colorationSelect.addEventListener('change', updateColoration);
        imagePositionSelect.addEventListener('change', updateLayout);
        leadInput.addEventListener('input', updateText);
        basVignettesInput.addEventListener('input', updateText);
        creditsPhotoInput.addEventListener('input', updateText);

        zoomSlider.addEventListener('input', () => {
            zoomLevel = zoomSlider.value / 100;
            zoomValueDisplay.textContent = `${zoomSlider.value}%`;
            applyImageTransform();
        });

        imageUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                fileNameDisplay.textContent = file.name;
                imageFrame.style.backgroundColor = '#E1001A';
                const reader = new FileReader();
                reader.onload = (ev) => {
                    bgImage.src = ev.target.result;
                    bgImage.style.display = 'block';
                    currentX = 0;
                    currentY = 0;
                    zoomLevel = 1;
                    zoomSlider.value = 100;
                    zoomValueDisplay.textContent = '100%';
                    applyImageTransform();
                };
                reader.readAsDataURL(file);
            } else {
                fileNameDisplay.textContent = '';
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                imageFrame.style.backgroundColor = '#E1001A';
            }
        });

        bgImage.addEventListener('mousedown', (e) => {
            if (bgImage.style.display === 'none' || !bgImage.getAttribute('src')) return;
            isDragging = true;
            startX = e.clientX - currentX;
            startY = e.clientY - currentY;
            e.preventDefault();
        });

        const onMouseMove = (e) => {
            if (!isDragging) return;
            currentX = e.clientX - startX;
            currentY = e.clientY - startY;
            applyImageTransform();
        };
        const onMouseUp = () => { isDragging = false; };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        updateColoration();
        updateLayout();

        return {
            updateLayout,
            getState,
            setState,
            cleanup: () => {
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
            }
        };
    }

    // 2B. MODÈLE : TEXTE/IMAGE (copie de Chapeau + Intertitre + police taille Gros de Texte)
    function buildTexteImageTemplate({ slideIndex, controlsMount, previewContainer }) {
        previewContainer.className = `preview-container template-texte-image theme-noir img-pos-haut intertitre-${globalIntertitreColor}`;
        previewContainer.style.backgroundColor = '';

        controlsMount.innerHTML = `
            <!-- Box 1 : Intertitre (même style que l'intertitre dans le template Texte, lié globalement) -->
            <div class="field-group-box">
                <label for="texte-image-title-${slideIndex}">Intertitre :</label>
                <div class="image-layout-radios intertitre-color-radios">
                    <label class="radio-option-label">
                        <input type="radio" class="intertitre-color-radio" name="intertitreColor-${slideIndex}" value="rouge" ${globalIntertitreColor === 'rouge' ? 'checked' : ''}>
                        <span>Rouge</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" class="intertitre-color-radio" name="intertitreColor-${slideIndex}" value="blanc" ${globalIntertitreColor === 'blanc' ? 'checked' : ''}>
                        <span>Blanc</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" class="intertitre-color-radio" name="intertitreColor-${slideIndex}" value="noir" ${globalIntertitreColor === 'noir' ? 'checked' : ''}>
                        <span>Noir</span>
                    </label>
                </div>
                <textarea id="texte-image-title-${slideIndex}" class="texte-image-title-input" rows="2" placeholder="Entrez l'intertitre ici..."></textarea>
            </div>

            <!-- Box 2 : Texte -->
            <div class="field-group-box">
                <label for="texte-image-input-${slideIndex}">Texte :</label>
                <textarea id="texte-image-input-${slideIndex}" class="texte-image-input" rows="5" placeholder="Entrez le texte ici..."></textarea>
            </div>

            <!-- Box 3 : Image + Positionnement + Zoom -->
            <div class="field-group-box">
                <label>Image :</label>

                <label for="texte-image-pos-${slideIndex}">Positionnement :</label>
                <select id="texte-image-pos-${slideIndex}" class="image-position-select">
                    <option value="off">Off</option>
                    <option value="haut" selected>Haut</option>
                    <option value="bas">Bas</option>
                </select>

                <label for="texte-image-upload-${slideIndex}" class="file-upload-btn" style="margin-top: 12px;">Choisir un fichier</label>
                <input type="file" id="texte-image-upload-${slideIndex}" class="image-upload" accept="image/jpeg, image/png, image/webp" style="display: none;">
                <div class="file-name-display"></div>

                <div class="zoom-controls-wrapper">
                    <label for="texte-image-zoom-${slideIndex}">Zoom de l'image (<span class="zoom-value-display">100%</span>) :</label>
                    <input type="range" id="texte-image-zoom-${slideIndex}" class="zoom-slider" min="10" max="250" value="100" step="1">
                </div>
            </div>

            <!-- Box 4 : Coloration -->
            <div class="field-group-box">
                <label for="texte-image-color-${slideIndex}">Coloration :</label>
                <select id="texte-image-color-${slideIndex}" class="coloration-select">
                    <option value="noir" selected>Noir</option>
                    <option value="blanc">Blanc</option>
                </select>
            </div>

            <!-- Box 5 : Bas de vignettes + Crédits photo -->
            <div class="field-group-box">
                <label for="texte-image-bas-${slideIndex}">Bas de vignettes :</label>
                <input type="text" id="texte-image-bas-${slideIndex}" class="bas-vignettes-input" placeholder="Légende facultative">

                <label for="texte-image-credits-${slideIndex}">Crédits photo :</label>
                <input type="text" id="texte-image-credits-${slideIndex}" class="credits-photo-input" placeholder="Crédits photo agence">
            </div>
        `;

        previewContainer.innerHTML = `
            <div class="texte-image-frame">
                <img class="bg-image" alt="Fond">
            </div>
            <div class="titre-bottom-gradient"></div>
            <div class="texte-image-text-box">
                <div class="texte-image-title-output"></div>
                <div class="texte-image-output"></div>
            </div>
            <div class="footer-meta-box">
                <div class="bas-vignettes-output"></div>
                <div class="credits-photo-output"></div>
            </div>
        `;

        const intertitreColorRadios = controlsMount.querySelectorAll('.intertitre-color-radio');
        const titleInput = controlsMount.querySelector('.texte-image-title-input');
        const colorationSelect = controlsMount.querySelector('.coloration-select');
        const imagePositionSelect = controlsMount.querySelector('.image-position-select');
        const texteInput = controlsMount.querySelector('.texte-image-input');
        const basVignettesInput = controlsMount.querySelector('.bas-vignettes-input');
        const creditsPhotoInput = controlsMount.querySelector('.credits-photo-input');
        const imageUpload = controlsMount.querySelector('.image-upload');
        const fileNameDisplay = controlsMount.querySelector('.file-name-display');
        const zoomSlider = controlsMount.querySelector('.zoom-slider');
        const zoomValueDisplay = controlsMount.querySelector('.zoom-value-display');

        const imageFrame = previewContainer.querySelector('.texte-image-frame');
        const bgImage = previewContainer.querySelector('.bg-image');
        const textBox = previewContainer.querySelector('.texte-image-text-box');
        const titleOutput = previewContainer.querySelector('.texte-image-title-output');
        const texteOutput = previewContainer.querySelector('.texte-image-output');
        const footerMetaBox = previewContainer.querySelector('.footer-meta-box');
        const basVignettesOutput = previewContainer.querySelector('.bas-vignettes-output');
        const creditsPhotoOutput = previewContainer.querySelector('.credits-photo-output');

        let isDragging = false;
        let startX = 0, startY = 0;
        let currentX = 0, currentY = 0;
        let zoomLevel = 1;

        function applyImageTransform() {
            bgImage.style.transform = `translate(-50%, -50%) translate(${currentX}px, ${currentY}px) scale(${zoomLevel})`;
        }

        function updateColoration() {
            const isNoir = colorationSelect.value === 'noir';
            previewContainer.classList.toggle('theme-noir', isNoir);
            previewContainer.classList.toggle('theme-blanc', !isNoir);
        }

        function updateLayout() {
            const pos = imagePositionSelect.value;
            previewContainer.classList.remove('img-pos-off', 'img-pos-haut', 'img-pos-bas');
            previewContainer.classList.add(`img-pos-${pos}`);

            if (pos === 'bas') {
                const containerRect = previewContainer.getBoundingClientRect();
                const hasVisibleText = titleOutput.offsetHeight > 0 || texteOutput.offsetHeight > 0;
                let anchorBottom = textBox.offsetTop + textBox.offsetHeight;

                if (containerRect.height > 0 && hasVisibleText) {
                    const boxRect = textBox.getBoundingClientRect();
                    anchorBottom = boxRect.bottom - containerRect.top;
                } else if (!hasVisibleText) {
                    anchorBottom = 60;
                }

                imageFrame.style.top = `${Math.round((anchorBottom + 40) * 10) / 10}px`;
            } else {
                imageFrame.style.top = '';
            }
        }

        function updateText() {
            const titleText = titleInput.value.replace(/'/g, '’');
            if (titleText.trim() !== "") {
                const formattedTitle = titleText
                    .split('\n')
                    .map((l) => applyDynamicTextFormatter(l))
                    .join('<br>');
                titleOutput.innerHTML = `<mark class="surlignage">${formattedTitle}</mark>`;
                titleOutput.style.display = "block";
            } else {
                titleOutput.innerHTML = "";
                titleOutput.style.display = "none";
            }

            const bodyText = texteInput.value.replace(/'/g, '’');
            if (bodyText.trim() !== "") {
                texteOutput.innerHTML = bodyText.split('\n').map((l) => applyDynamicTextFormatter(l)).join('<br>');
                texteOutput.style.display = "block";
            } else {
                texteOutput.innerHTML = "";
                texteOutput.style.display = "none";
            }

            const basText = basVignettesInput.value.replace(/'/g, '’');
            const creditsText = creditsPhotoInput.value.replace(/'/g, '’');
            const hasBas = basText.trim() !== "";
            const hasCredits = creditsText.trim() !== "";

            basVignettesOutput.style.display = hasBas ? "block" : "none";
            basVignettesOutput.innerHTML = hasBas ? applyDynamicTextFormatter(basText) : "";

            creditsPhotoOutput.style.display = hasCredits ? "block" : "none";
            creditsPhotoOutput.innerHTML = hasCredits ? applyDynamicTextFormatter(creditsText) : "";
            previewContainer.classList.toggle('has-credits-photo', hasCredits);

            footerMetaBox.style.display = (hasBas || hasCredits) ? "flex" : "none";
            updateLayout();
        }

        function getState() {
            const imgSrc = bgImage.getAttribute('src') || '';
            return {
                title: titleInput.value,
                texte: texteInput.value,
                imagePosition: imagePositionSelect.value,
                coloration: colorationSelect.value,
                basVignettes: basVignettesInput.value,
                creditsPhoto: creditsPhotoInput.value,
                imageSrc: imgSrc,
                hasImage: Boolean(imgSrc) && bgImage.style.display !== 'none',
                fileName: fileNameDisplay.textContent,
                zoom: zoomSlider.value,
                currentX,
                currentY
            };
        }

        function setState(state) {
            if (!state) return;
            titleInput.value = state.title || '';
            texteInput.value = state.texte || '';
            imagePositionSelect.value = state.imagePosition || 'haut';
            colorationSelect.value = state.coloration || 'noir';
            basVignettesInput.value = state.basVignettes || '';
            creditsPhotoInput.value = state.creditsPhoto || '';

            if (state.hasImage && state.imageSrc) {
                bgImage.src = state.imageSrc;
                bgImage.style.display = 'block';
                fileNameDisplay.textContent = state.fileName || '';
                imageFrame.style.backgroundColor = '#E1001A';
                currentX = Number(state.currentX) || 0;
                currentY = Number(state.currentY) || 0;
                zoomSlider.value = state.zoom !== undefined ? state.zoom : 100;
                zoomLevel = Number(zoomSlider.value) / 100;
                zoomValueDisplay.textContent = `${zoomSlider.value}%`;
                applyImageTransform();
            } else {
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                fileNameDisplay.textContent = '';
                currentX = 0;
                currentY = 0;
                zoomSlider.value = 100;
                zoomLevel = 1;
                zoomValueDisplay.textContent = '100%';
            }

            updateColoration();
            updateText();
        }

        intertitreColorRadios.forEach((radio) => {
            radio.addEventListener('change', () => {
                if (radio.checked) {
                    setGlobalIntertitreColor(radio.value);
                }
            });
        });

        titleInput.addEventListener('input', updateText);
        colorationSelect.addEventListener('change', updateColoration);
        imagePositionSelect.addEventListener('change', updateLayout);
        texteInput.addEventListener('input', updateText);
        basVignettesInput.addEventListener('input', updateText);
        creditsPhotoInput.addEventListener('input', updateText);

        zoomSlider.addEventListener('input', () => {
            zoomLevel = zoomSlider.value / 100;
            zoomValueDisplay.textContent = `${zoomSlider.value}%`;
            applyImageTransform();
        });

        imageUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                fileNameDisplay.textContent = file.name;
                imageFrame.style.backgroundColor = '#E1001A';
                const reader = new FileReader();
                reader.onload = (ev) => {
                    bgImage.src = ev.target.result;
                    bgImage.style.display = 'block';
                    currentX = 0;
                    currentY = 0;
                    zoomLevel = 1;
                    zoomSlider.value = 100;
                    zoomValueDisplay.textContent = '100%';
                    applyImageTransform();
                };
                reader.readAsDataURL(file);
            } else {
                fileNameDisplay.textContent = '';
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                imageFrame.style.backgroundColor = '#E1001A';
            }
        });

        bgImage.addEventListener('mousedown', (e) => {
            if (bgImage.style.display === 'none' || !bgImage.getAttribute('src')) return;
            isDragging = true;
            startX = e.clientX - currentX;
            startY = e.clientY - currentY;
            e.preventDefault();
        });

        const onMouseMove = (e) => {
            if (!isDragging) return;
            currentX = e.clientX - startX;
            currentY = e.clientY - startY;
            applyImageTransform();
        };
        const onMouseUp = () => { isDragging = false; };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        updateColoration();
        updateLayout();

        return {
            updateLayout,
            getState,
            setState,
            cleanup: () => {
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
            }
        };
    }

    // 3. MODÈLE : TEXTE (Intertitre surligné Verlag-MidBold lié + 4 blocs Texte progressifs avec tailles Gros/Moyen/Petit et Encadré)
    const TEXTE_BLOCKS_COUNT = 4;

    function buildTexteTemplate({ slideIndex, controlsMount, previewContainer }) {
        previewContainer.className = `preview-container template-texte theme-noir intertitre-${globalIntertitreColor}`;
        previewContainer.style.backgroundColor = '';

        const defaultSizes = { 1: 'gros', 2: 'moyen', 3: 'petit', 4: 'petit' };
        let visibleBlocksCount = 1;

        let texteBoxesHtml = '';
        let texteOutputsHtml = '';

        for (let b = 1; b <= TEXTE_BLOCKS_COUNT; b++) {
            const defSize = defaultSizes[b] || 'petit';
            const hiddenClass = b > visibleBlocksCount ? ' is-hidden' : '';

            texteBoxesHtml += `
            <!-- Box Texte ${b} -->
            <div class="field-group-box texte-block-box${hiddenClass}" data-block="${b}">
                <label for="texte-input-${slideIndex}-${b}">Texte ${b} :</label>
                <div class="texte-size-radios">
                    <label class="radio-option-label">
                        <input type="radio" name="texteSize-${slideIndex}-${b}" value="gros" ${defSize === 'gros' ? 'checked' : ''}>
                        <span>Gros</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" name="texteSize-${slideIndex}-${b}" value="moyen" ${defSize === 'moyen' ? 'checked' : ''}>
                        <span>Moyen</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" name="texteSize-${slideIndex}-${b}" value="petit" ${defSize === 'petit' ? 'checked' : ''}>
                        <span>Petit</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" class="texte-encadre-radio" name="texteEncadre-${slideIndex}-${b}" value="encadre" data-block="${b}" data-was-checked="false">
                        <span>Box</span>
                    </label>
                </div>
                <textarea id="texte-input-${slideIndex}-${b}" class="texte-input" data-block="${b}" rows="3" placeholder="Entrez le texte ${b} ici..."></textarea>
            </div>
            `;

            texteOutputsHtml += `<div class="texte-output size-${defSize}" data-block="${b}"></div>\n                `;
        }

        controlsMount.innerHTML = `
            <!-- Box Intertitre (style mark + Verlag-MidBold en tout temps, lié globalement) -->
            <div class="field-group-box">
                <label for="texte-title-${slideIndex}">Intertitre :</label>
                <div class="image-layout-radios intertitre-color-radios">
                    <label class="radio-option-label">
                        <input type="radio" class="intertitre-color-radio" name="intertitreColor-${slideIndex}" value="rouge" ${globalIntertitreColor === 'rouge' ? 'checked' : ''}>
                        <span>Rouge</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" class="intertitre-color-radio" name="intertitreColor-${slideIndex}" value="blanc" ${globalIntertitreColor === 'blanc' ? 'checked' : ''}>
                        <span>Blanc</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" class="intertitre-color-radio" name="intertitreColor-${slideIndex}" value="noir" ${globalIntertitreColor === 'noir' ? 'checked' : ''}>
                        <span>Noir</span>
                    </label>
                </div>
                <textarea id="texte-title-${slideIndex}" class="texte-title-input" rows="2" placeholder="Entrez l'intertitre ici..."></textarea>
            </div>

            ${texteBoxesHtml}

            <button type="button" class="btn-add-texte-block" title="Ajouter un champ texte" aria-label="Ajouter un champ texte">+</button>

            <!-- Box Coloration -->
            <div class="field-group-box">
                <label for="texte-color-${slideIndex}">Coloration :</label>
                <select id="texte-color-${slideIndex}" class="coloration-select">
                    <option value="noir" selected>Noir</option>
                    <option value="blanc">Blanc</option>
                </select>
            </div>
        `;

        previewContainer.innerHTML = `
            <div class="texte-text-box">
                <div class="texte-title-output"></div>
                ${texteOutputsHtml}
            </div>
        `;

        const intertitreColorRadios = controlsMount.querySelectorAll('.intertitre-color-radio');
        const titleInput = controlsMount.querySelector('.texte-title-input');
        const colorationSelect = controlsMount.querySelector('.coloration-select');
        const addTexteBlockBtn = controlsMount.querySelector('.btn-add-texte-block');
        const titleOutput = previewContainer.querySelector('.texte-title-output');

        const blockControls = [];
        for (let b = 1; b <= TEXTE_BLOCKS_COUNT; b++) {
            const boxEl = controlsMount.querySelector(`.texte-block-box[data-block="${b}"]`);
            const inputEl = controlsMount.querySelector(`.texte-input[data-block="${b}"]`);
            const radios = controlsMount.querySelectorAll(`input[name="texteSize-${slideIndex}-${b}"]`);
            const encadreRadio = controlsMount.querySelector(`.texte-encadre-radio[data-block="${b}"]`);
            const outputEl = previewContainer.querySelector(`.texte-output[data-block="${b}"]`);
            blockControls.push({ b, boxEl, inputEl, radios, encadreRadio, outputEl });
        }

        function updateVisibleTexteBlocks() {
            blockControls.forEach(({ b, boxEl }) => {
                if (boxEl) {
                    boxEl.classList.toggle('is-hidden', b > visibleBlocksCount);
                }
            });
            if (addTexteBlockBtn) {
                const maxReached = visibleBlocksCount >= TEXTE_BLOCKS_COUNT;
                addTexteBlockBtn.disabled = maxReached;
                addTexteBlockBtn.title = maxReached
                    ? `Maximum de ${TEXTE_BLOCKS_COUNT} champs texte atteint`
                    : 'Ajouter un champ texte';
            }
        }

        function updateColoration() {
            const isNoir = colorationSelect.value === 'noir';
            previewContainer.classList.toggle('theme-noir', isNoir);
            previewContainer.classList.toggle('theme-blanc', !isNoir);
        }

        function updateLayout() {}

        function updateText() {
            const titleText = titleInput.value.replace(/'/g, '’');
            if (titleText.trim() !== "") {
                const formattedTitle = titleText
                    .split('\n')
                    .map((l) => applyDynamicTextFormatter(l))
                    .join('<br>');
                titleOutput.innerHTML = `<mark class="surlignage">${formattedTitle}</mark>`;
                titleOutput.style.display = "block";
            } else {
                titleOutput.innerHTML = "";
                titleOutput.style.display = "none";
            }

            blockControls.forEach(({ b, inputEl, encadreRadio, outputEl }) => {
                const checkedRadio = controlsMount.querySelector(`input[name="texteSize-${slideIndex}-${b}"]:checked`);
                const sizeVal = checkedRadio ? checkedRadio.value : 'moyen';
                outputEl.classList.remove('size-petit', 'size-moyen', 'size-gros');
                outputEl.classList.add(`size-${sizeVal}`);
                outputEl.classList.toggle('is-encadre', Boolean(encadreRadio && encadreRadio.checked));

                const bodyText = inputEl.value.replace(/'/g, '’');
                if (bodyText.trim() !== "") {
                    outputEl.innerHTML = bodyText
                        .split('\n')
                        .map((l) => applyDynamicTextFormatter(l))
                        .join('<br>');
                    outputEl.style.display = "block";
                } else {
                    outputEl.innerHTML = "";
                    outputEl.style.display = "none";
                }
            });
        }

        function getState() {
            return {
                title: titleInput.value,
                coloration: colorationSelect.value,
                visibleBlocksCount,
                blocks: blockControls.map(({ b, inputEl, encadreRadio }) => {
                    const checkedRadio = controlsMount.querySelector(`input[name="texteSize-${slideIndex}-${b}"]:checked`);
                    return {
                        text: inputEl.value,
                        size: checkedRadio ? checkedRadio.value : (defaultSizes[b] || 'petit'),
                        encadre: Boolean(encadreRadio && encadreRadio.checked)
                    };
                })
            };
        }

        function setState(state) {
            if (!state) return;
            titleInput.value = state.title || '';
            colorationSelect.value = state.coloration || 'noir';
            visibleBlocksCount = Math.max(1, Math.min(TEXTE_BLOCKS_COUNT, Number(state.visibleBlocksCount) || 1));

            if (Array.isArray(state.blocks)) {
                blockControls.forEach(({ inputEl, radios, encadreRadio }, idx) => {
                    const bState = state.blocks[idx];
                    if (!bState) return;
                    inputEl.value = bState.text || '';
                    radios.forEach((radio) => {
                        radio.checked = radio.value === bState.size;
                    });
                    if (encadreRadio) {
                        const isEncadre = Boolean(bState.encadre);
                        encadreRadio.checked = isEncadre;
                        encadreRadio.dataset.wasChecked = String(isEncadre);
                    }
                });
            }

            updateVisibleTexteBlocks();
            updateColoration();
            updateText();
        }

        intertitreColorRadios.forEach((radio) => {
            radio.addEventListener('change', () => {
                if (radio.checked) {
                    setGlobalIntertitreColor(radio.value);
                }
            });
        });

        if (addTexteBlockBtn) {
            addTexteBlockBtn.addEventListener('click', () => {
                if (visibleBlocksCount >= TEXTE_BLOCKS_COUNT) return;
                visibleBlocksCount += 1;
                updateVisibleTexteBlocks();
                const revealedInput = controlsMount.querySelector(`.texte-input[data-block="${visibleBlocksCount}"]`);
                if (revealedInput) {
                    revealedInput.focus();
                }
            });
        }

        colorationSelect.addEventListener('change', updateColoration);
        titleInput.addEventListener('input', updateText);

        blockControls.forEach(({ inputEl, radios, encadreRadio }) => {
            inputEl.addEventListener('input', updateText);
            radios.forEach((radio) => radio.addEventListener('change', updateText));
            if (encadreRadio) {
                encadreRadio.addEventListener('click', () => {
                    if (encadreRadio.dataset.wasChecked === 'true') {
                        encadreRadio.checked = false;
                        encadreRadio.dataset.wasChecked = 'false';
                    } else {
                        encadreRadio.checked = true;
                        encadreRadio.dataset.wasChecked = 'true';
                    }
                    updateText();
                });
            }
        });

        updateVisibleTexteBlocks();
        updateColoration();
        updateText();

        return {
            updateLayout,
            getState,
            setState,
            cleanup: () => {}
        };
    }

    // 4. MODÈLE : IMAGE (Pleine page uniquement)
    function buildImageTemplate({ slideIndex, controlsMount, previewContainer }) {
        previewContainer.className = 'preview-container template-image mark-rouge';
        previewContainer.style.backgroundColor = '';

        controlsMount.innerHTML = `
            <!-- Box 1 : Image + Zoom (Pleine page uniquement) -->
            <div class="field-group-box">
                <label>Image :</label>

                <label for="image-upload-${slideIndex}" class="file-upload-btn">Choisir un fichier</label>
                <input type="file" id="image-upload-${slideIndex}" class="image-upload" accept="image/jpeg, image/png, image/webp" style="display: none;">
                <div class="file-name-display"></div>

                <div class="zoom-controls-wrapper">
                    <label for="image-zoom-${slideIndex}">Zoom de l'image (<span class="zoom-value-display">100%</span>) :</label>
                    <input type="range" id="image-zoom-${slideIndex}" class="zoom-slider" min="10" max="250" value="100" step="1">
                </div>
            </div>

            <!-- Box 2 : Texte facultatif + Boutons radio Blanc / Rouge -->
            <div class="field-group-box">
                <label for="image-optional-text-${slideIndex}">Texte facultatif :</label>
                <div class="image-layout-radios">
                    <label class="radio-option-label">
                        <input type="radio" name="imageMarkColor-${slideIndex}" value="blanc">
                        <span>Blanc</span>
                    </label>
                    <label class="radio-option-label">
                        <input type="radio" name="imageMarkColor-${slideIndex}" value="rouge" checked>
                        <span>Rouge</span>
                    </label>
                </div>
                <textarea id="image-optional-text-${slideIndex}" class="image-optional-input" rows="3" placeholder="Entrez le texte facultatif ici..."></textarea>
            </div>

            <!-- Box 3 : Bas de vignettes + Crédits photo -->
            <div class="field-group-box">
                <label for="image-bas-${slideIndex}">Bas de vignettes :</label>
                <input type="text" id="image-bas-${slideIndex}" class="bas-vignettes-input" placeholder="Légende facultative">

                <label for="image-credits-${slideIndex}">Crédits photo :</label>
                <input type="text" id="image-credits-${slideIndex}" class="credits-photo-input" placeholder="Crédits photo agence">
            </div>
        `;

        previewContainer.innerHTML = `
            <div class="image-tpl-frame">
                <img class="bg-image" alt="Fond">
            </div>
            <div class="titre-bottom-gradient"></div>
            <div class="image-tpl-text-box">
                <div class="image-tpl-optional-output"></div>
            </div>
            <div class="footer-meta-box">
                <div class="bas-vignettes-output"></div>
                <div class="credits-photo-output"></div>
            </div>
        `;

        const imageUpload = controlsMount.querySelector('.image-upload');
        const fileNameDisplay = controlsMount.querySelector('.file-name-display');
        const zoomSlider = controlsMount.querySelector('.zoom-slider');
        const zoomValueDisplay = controlsMount.querySelector('.zoom-value-display');
        const markColorRadios = controlsMount.querySelectorAll(`input[name="imageMarkColor-${slideIndex}"]`);
        const optionalTextInput = controlsMount.querySelector('.image-optional-input');
        const basVignettesInput = controlsMount.querySelector('.bas-vignettes-input');
        const creditsPhotoInput = controlsMount.querySelector('.credits-photo-input');

        const bgImage = previewContainer.querySelector('.bg-image');
        const optionalTextOutput = previewContainer.querySelector('.image-tpl-optional-output');
        const footerMetaBox = previewContainer.querySelector('.footer-meta-box');
        const basVignettesOutput = previewContainer.querySelector('.bas-vignettes-output');
        const creditsPhotoOutput = previewContainer.querySelector('.credits-photo-output');

        let isDragging = false;
        let startX = 0, startY = 0;
        let currentX = 0, currentY = 0;
        let zoomLevel = 1;

        function updateMarkColor() {
            const checked = controlsMount.querySelector(`input[name="imageMarkColor-${slideIndex}"]:checked`);
            const isBlanc = checked && checked.value === 'blanc';
            previewContainer.classList.toggle('mark-blanc', isBlanc);
            previewContainer.classList.toggle('mark-rouge', !isBlanc);
        }

        function updateLayout() {}

        function applyImageTransform() {
            bgImage.style.transform = `translate(-50%, -50%) translate(${currentX}px, ${currentY}px) scale(${zoomLevel})`;
        }

        function updateText() {
            const optionalText = optionalTextInput.value.replace(/'/g, '’');
            if (optionalText.trim() !== "") {
                const formattedText = optionalText
                    .split('\n')
                    .map((l) => applyDynamicTextFormatter(l))
                    .join('<br>');
                optionalTextOutput.innerHTML = `<mark class="surlignage">${formattedText}</mark>`;
                optionalTextOutput.style.display = "block";
            } else {
                optionalTextOutput.innerHTML = "";
                optionalTextOutput.style.display = "none";
            }

            const basVignettesText = basVignettesInput.value.replace(/'/g, '’');
            const creditsPhotoText = creditsPhotoInput.value.replace(/'/g, '’');
            const hasBasVignettes = basVignettesText.trim() !== "";
            const hasCreditsPhoto = creditsPhotoText.trim() !== "";

            basVignettesOutput.style.display = hasBasVignettes ? "block" : "none";
            basVignettesOutput.innerHTML = hasBasVignettes ? applyDynamicTextFormatter(basVignettesText) : "";

            creditsPhotoOutput.style.display = hasCreditsPhoto ? "block" : "none";
            creditsPhotoOutput.innerHTML = hasCreditsPhoto ? applyDynamicTextFormatter(creditsPhotoText) : "";
            previewContainer.classList.toggle('has-credits-photo', hasCreditsPhoto);

            footerMetaBox.style.display = (hasBasVignettes || hasCreditsPhoto) ? "flex" : "none";
        }

        function getState() {
            const checked = controlsMount.querySelector(`input[name="imageMarkColor-${slideIndex}"]:checked`);
            const imgSrc = bgImage.getAttribute('src') || '';
            return {
                markColor: checked ? checked.value : 'rouge',
                optionalText: optionalTextInput.value,
                basVignettes: basVignettesInput.value,
                creditsPhoto: creditsPhotoInput.value,
                imageSrc: imgSrc,
                hasImage: Boolean(imgSrc) && bgImage.style.display !== 'none',
                fileName: fileNameDisplay.textContent,
                zoom: zoomSlider.value,
                currentX,
                currentY
            };
        }

        function setState(state) {
            if (!state) return;
            const targetColor = state.markColor || 'rouge';
            markColorRadios.forEach((radio) => {
                radio.checked = radio.value === targetColor;
            });
            optionalTextInput.value = state.optionalText || '';
            basVignettesInput.value = state.basVignettes || '';
            creditsPhotoInput.value = state.creditsPhoto || '';

            if (state.hasImage && state.imageSrc) {
                bgImage.src = state.imageSrc;
                bgImage.style.display = 'block';
                fileNameDisplay.textContent = state.fileName || '';
                previewContainer.classList.add('has-image');
                currentX = Number(state.currentX) || 0;
                currentY = Number(state.currentY) || 0;
                zoomSlider.value = state.zoom !== undefined ? state.zoom : 100;
                zoomLevel = Number(zoomSlider.value) / 100;
                zoomValueDisplay.textContent = `${zoomSlider.value}%`;
                applyImageTransform();
            } else {
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                fileNameDisplay.textContent = '';
                previewContainer.classList.remove('has-image');
                currentX = 0;
                currentY = 0;
                zoomSlider.value = 100;
                zoomLevel = 1;
                zoomValueDisplay.textContent = '100%';
            }

            updateMarkColor();
            updateText();
        }

        markColorRadios.forEach((radio) => radio.addEventListener('change', updateMarkColor));
        optionalTextInput.addEventListener('input', updateText);
        basVignettesInput.addEventListener('input', updateText);
        creditsPhotoInput.addEventListener('input', updateText);

        zoomSlider.addEventListener('input', () => {
            zoomLevel = zoomSlider.value / 100;
            zoomValueDisplay.textContent = `${zoomSlider.value}%`;
            applyImageTransform();
        });

        imageUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                fileNameDisplay.textContent = file.name;
                previewContainer.classList.add('has-image');
                const reader = new FileReader();
                reader.onload = (ev) => {
                    bgImage.src = ev.target.result;
                    bgImage.style.display = 'block';
                    currentX = 0;
                    currentY = 0;
                    zoomLevel = 1;
                    zoomSlider.value = 100;
                    zoomValueDisplay.textContent = '100%';
                    applyImageTransform();
                };
                reader.readAsDataURL(file);
            } else {
                fileNameDisplay.textContent = '';
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                previewContainer.classList.remove('has-image');
            }
        });

        bgImage.addEventListener('mousedown', (e) => {
            if (bgImage.style.display === 'none' || !bgImage.getAttribute('src')) return;
            isDragging = true;
            startX = e.clientX - currentX;
            startY = e.clientY - currentY;
            e.preventDefault();
        });

        const onMouseMove = (e) => {
            if (!isDragging) return;
            currentX = e.clientX - startX;
            currentY = e.clientY - startY;
            applyImageTransform();
        };
        const onMouseUp = () => { isDragging = false; };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        updateMarkColor();

        return {
            updateLayout,
            getState,
            setState,
            cleanup: () => {
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
            }
        };
    }

    // 5. MODÈLE : QUOTE (basé sur Chapeau, sans image ni bas de vignettes, avec Source/Rôle et guillemets « »)
    function buildQuoteTemplate({ slideIndex, controlsMount, previewContainer }) {
        previewContainer.className = 'preview-container template-quote theme-noir';
        previewContainer.style.backgroundColor = '';

        controlsMount.innerHTML = `
            <!-- Box 1 : Extrait -->
            <div class="field-group-box">
                <label for="quote-input-${slideIndex}">Extrait :</label>
                <textarea id="quote-input-${slideIndex}" class="quote-input" rows="5" placeholder="Entrez l'extrait ici..."></textarea>
            </div>

            <!-- Box 2 : Source de la citation + Rôle de l'intervenant -->
            <div class="field-group-box">
                <label for="quote-source-${slideIndex}">Source de la citation :</label>
                <input type="text" id="quote-source-${slideIndex}" class="quote-source-input" placeholder="Nom de l'intervenant">

                <label for="quote-role-${slideIndex}">Rôle de l'intervenant :</label>
                <input type="text" id="quote-role-${slideIndex}" class="quote-role-input" placeholder="Titre ou fonction">
            </div>

            <!-- Box 3 : Coloration -->
            <div class="field-group-box">
                <label for="quote-color-${slideIndex}">Coloration :</label>
                <select id="quote-color-${slideIndex}" class="coloration-select">
                    <option value="noir" selected>Noir</option>
                    <option value="blanc">Blanc</option>
                </select>
            </div>
        `;

        previewContainer.innerHTML = `
            <div class="quote-open-mark" aria-hidden="true">«</div>
            <div class="quote-text-box">
                <div class="quote-output"></div>
                <div class="quote-meta-box">
                    <div class="quote-source-output"></div>
                    <div class="quote-role-output"></div>
                </div>
            </div>
        `;

        const quoteInput = controlsMount.querySelector('.quote-input');
        const sourceInput = controlsMount.querySelector('.quote-source-input');
        const roleInput = controlsMount.querySelector('.quote-role-input');
        const colorationSelect = controlsMount.querySelector('.coloration-select');

        const quoteOutput = previewContainer.querySelector('.quote-output');
        const metaBox = previewContainer.querySelector('.quote-meta-box');
        const sourceOutput = previewContainer.querySelector('.quote-source-output');
        const roleOutput = previewContainer.querySelector('.quote-role-output');

        function updateColoration() {
            const isNoir = colorationSelect.value === 'noir';
            previewContainer.classList.toggle('theme-noir', isNoir);
            previewContainer.classList.toggle('theme-blanc', !isNoir);
        }

        function updateLayout() {}

        function updateText() {
            const quoteText = quoteInput.value.replace(/'/g, '’');
            if (quoteText.trim() !== "") {
                const formatted = quoteText
                    .split('\n')
                    .map((l) => applyDynamicTextFormatter(l))
                    .join('<br>');
                quoteOutput.innerHTML = `${formatted}<span class="quote-close-anchor" aria-hidden="true"><span class="quote-close-mark">»</span></span>`;
                quoteOutput.style.display = "block";
            } else {
                quoteOutput.innerHTML = "";
                quoteOutput.style.display = "none";
            }

            const sourceText = sourceInput.value.replace(/'/g, '’');
            const roleText = roleInput.value.replace(/'/g, '’');
            const hasSource = sourceText.trim() !== "";
            const hasRole = roleText.trim() !== "";

            sourceOutput.style.display = hasSource ? "block" : "none";
            sourceOutput.innerHTML = hasSource ? applyDynamicTextFormatter(sourceText) : "";

            roleOutput.style.display = hasRole ? "block" : "none";
            roleOutput.innerHTML = hasRole ? applyDynamicTextFormatter(roleText) : "";

            metaBox.style.display = (hasSource || hasRole) ? "flex" : "none";
        }

        function getState() {
            return {
                quote: quoteInput.value,
                source: sourceInput.value,
                role: roleInput.value,
                coloration: colorationSelect.value
            };
        }

        function setState(state) {
            if (!state) return;
            quoteInput.value = state.quote || '';
            sourceInput.value = state.source || '';
            roleInput.value = state.role || '';
            colorationSelect.value = state.coloration || 'noir';
            updateColoration();
            updateText();
        }

        colorationSelect.addEventListener('change', updateColoration);
        quoteInput.addEventListener('input', updateText);
        sourceInput.addEventListener('input', updateText);
        roleInput.addEventListener('input', updateText);

        updateColoration();
        updateText();

        return {
            updateLayout,
            getState,
            setState,
            cleanup: () => {}
        };
    }

    // 6. MODÈLE : GRAPHIQUE
    function buildGraphiqueTemplate({ slideIndex, controlsMount, previewContainer }) {
        previewContainer.className = 'preview-container template-graphique theme-noir img-pos-off';
        previewContainer.style.backgroundColor = '';

        controlsMount.innerHTML = `
            <!-- Box 1 : Titre / Description du graphique -->
            <div class="field-group-box">
                <label for="graphique-input-${slideIndex}">Titre / texte du graphique :</label>
                <textarea id="graphique-input-${slideIndex}" class="graphique-input" rows="4" placeholder="Entrez le texte du graphique ici..."></textarea>
            </div>

            <!-- Box 2 : Image du graphique + Positionnement + Zoom -->
            <div class="field-group-box">
                <label>Graphique / Image :</label>

                <label for="graphique-img-pos-${slideIndex}">Positionnement :</label>
                <select id="graphique-img-pos-${slideIndex}" class="image-position-select">
                    <option value="off" selected>Off</option>
                    <option value="haut">Haut</option>
                    <option value="bas">Bas</option>
                </select>

                <label for="graphique-upload-${slideIndex}" class="file-upload-btn" style="margin-top: 12px;">Choisir un fichier</label>
                <input type="file" id="graphique-upload-${slideIndex}" class="image-upload" accept="image/jpeg, image/png, image/webp" style="display: none;">
                <div class="file-name-display"></div>

                <div class="zoom-controls-wrapper">
                    <label for="graphique-zoom-${slideIndex}">Zoom de l'image (<span class="zoom-value-display">100%</span>) :</label>
                    <input type="range" id="graphique-zoom-${slideIndex}" class="zoom-slider" min="10" max="250" value="100" step="1">
                </div>
            </div>

            <!-- Box 3 : Coloration -->
            <div class="field-group-box">
                <label for="graphique-color-${slideIndex}">Coloration :</label>
                <select id="graphique-color-${slideIndex}" class="coloration-select">
                    <option value="noir" selected>Noir</option>
                    <option value="blanc">Blanc</option>
                </select>
            </div>

            <!-- Box 4 : Bas de vignettes + Crédits / Source -->
            <div class="field-group-box">
                <label for="graphique-bas-${slideIndex}">Bas de vignettes :</label>
                <input type="text" id="graphique-bas-${slideIndex}" class="bas-vignettes-input" placeholder="Légende facultative">

                <label for="graphique-credits-${slideIndex}">Source / Crédits :</label>
                <input type="text" id="graphique-credits-${slideIndex}" class="credits-photo-input" placeholder="Source ou crédits">
            </div>
        `;

        previewContainer.innerHTML = `
            <div class="graphique-image-frame">
                <img class="bg-image" alt="Graphique">
            </div>
            <div class="titre-bottom-gradient"></div>
            <div class="graphique-text-box">
                <div class="graphique-output"></div>
            </div>
            <div class="footer-meta-box">
                <div class="bas-vignettes-output"></div>
                <div class="credits-photo-output"></div>
            </div>
        `;

        const colorationSelect = controlsMount.querySelector('.coloration-select');
        const imagePositionSelect = controlsMount.querySelector('.image-position-select');
        const graphiqueInput = controlsMount.querySelector('.graphique-input');
        const basVignettesInput = controlsMount.querySelector('.bas-vignettes-input');
        const creditsPhotoInput = controlsMount.querySelector('.credits-photo-input');
        const imageUpload = controlsMount.querySelector('.image-upload');
        const fileNameDisplay = controlsMount.querySelector('.file-name-display');
        const zoomSlider = controlsMount.querySelector('.zoom-slider');
        const zoomValueDisplay = controlsMount.querySelector('.zoom-value-display');

        const imageFrame = previewContainer.querySelector('.graphique-image-frame');
        const bgImage = previewContainer.querySelector('.bg-image');
        const textBox = previewContainer.querySelector('.graphique-text-box');
        const graphiqueOutput = previewContainer.querySelector('.graphique-output');
        const footerMetaBox = previewContainer.querySelector('.footer-meta-box');
        const basVignettesOutput = previewContainer.querySelector('.bas-vignettes-output');
        const creditsPhotoOutput = previewContainer.querySelector('.credits-photo-output');

        let isDragging = false;
        let startX = 0, startY = 0;
        let currentX = 0, currentY = 0;
        let zoomLevel = 1;

        function applyImageTransform() {
            bgImage.style.transform = `translate(-50%, -50%) translate(${currentX}px, ${currentY}px) scale(${zoomLevel})`;
        }

        function updateColoration() {
            const isNoir = colorationSelect.value === 'noir';
            previewContainer.classList.toggle('theme-noir', isNoir);
            previewContainer.classList.toggle('theme-blanc', !isNoir);
        }

        function updateLayout() {
            const pos = imagePositionSelect.value;
            previewContainer.classList.remove('img-pos-off', 'img-pos-haut', 'img-pos-bas');
            previewContainer.classList.add(`img-pos-${pos}`);

            if (pos === 'bas') {
                const containerRect = previewContainer.getBoundingClientRect();
                let anchorBottom = textBox.offsetTop + textBox.offsetHeight;

                if (containerRect.height > 0 && graphiqueOutput.offsetHeight > 0) {
                    const rect = graphiqueOutput.getBoundingClientRect();
                    anchorBottom = rect.bottom - containerRect.top;
                } else if (graphiqueOutput.offsetHeight === 0) {
                    anchorBottom = 60;
                }

                imageFrame.style.top = `${Math.round((anchorBottom + 40) * 10) / 10}px`;
            } else {
                imageFrame.style.top = '';
            }
        }

        function updateText() {
            const gText = graphiqueInput.value.replace(/'/g, '’');
            if (gText.trim() !== "") {
                graphiqueOutput.innerHTML = gText.split('\n').map((l) => applyDynamicTextFormatter(l)).join('<br>');
                graphiqueOutput.style.display = "block";
            } else {
                graphiqueOutput.innerHTML = "";
                graphiqueOutput.style.display = "none";
            }

            const basText = basVignettesInput.value.replace(/'/g, '’');
            const creditsText = creditsPhotoInput.value.replace(/'/g, '’');
            const hasBas = basText.trim() !== "";
            const hasCredits = creditsText.trim() !== "";

            basVignettesOutput.style.display = hasBas ? "block" : "none";
            basVignettesOutput.innerHTML = hasBas ? applyDynamicTextFormatter(basText) : "";

            creditsPhotoOutput.style.display = hasCredits ? "block" : "none";
            creditsPhotoOutput.innerHTML = hasCredits ? applyDynamicTextFormatter(creditsText) : "";
            previewContainer.classList.toggle('has-credits-photo', hasCredits);

            footerMetaBox.style.display = (hasBas || hasCredits) ? "flex" : "none";
            updateLayout();
        }

        function getState() {
            const imgSrc = bgImage.getAttribute('src') || '';
            return {
                graphique: graphiqueInput.value,
                imagePosition: imagePositionSelect.value,
                coloration: colorationSelect.value,
                basVignettes: basVignettesInput.value,
                creditsPhoto: creditsPhotoInput.value,
                imageSrc: imgSrc,
                hasImage: Boolean(imgSrc) && bgImage.style.display !== 'none',
                fileName: fileNameDisplay.textContent,
                zoom: zoomSlider.value,
                currentX,
                currentY
            };
        }

        function setState(state) {
            if (!state) return;
            graphiqueInput.value = state.graphique || '';
            imagePositionSelect.value = state.imagePosition || 'off';
            colorationSelect.value = state.coloration || 'noir';
            basVignettesInput.value = state.basVignettes || '';
            creditsPhotoInput.value = state.creditsPhoto || '';

            if (state.hasImage && state.imageSrc) {
                bgImage.src = state.imageSrc;
                bgImage.style.display = 'block';
                fileNameDisplay.textContent = state.fileName || '';
                imageFrame.style.backgroundColor = '#E1001A';
                currentX = Number(state.currentX) || 0;
                currentY = Number(state.currentY) || 0;
                zoomSlider.value = state.zoom !== undefined ? state.zoom : 100;
                zoomLevel = Number(zoomSlider.value) / 100;
                zoomValueDisplay.textContent = `${zoomSlider.value}%`;
                applyImageTransform();
            } else {
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                fileNameDisplay.textContent = '';
                currentX = 0;
                currentY = 0;
                zoomSlider.value = 100;
                zoomLevel = 1;
                zoomValueDisplay.textContent = '100%';
            }

            updateColoration();
            updateText();
        }

        colorationSelect.addEventListener('change', updateColoration);
        imagePositionSelect.addEventListener('change', updateLayout);
        graphiqueInput.addEventListener('input', updateText);
        basVignettesInput.addEventListener('input', updateText);
        creditsPhotoInput.addEventListener('input', updateText);

        zoomSlider.addEventListener('input', () => {
            zoomLevel = zoomSlider.value / 100;
            zoomValueDisplay.textContent = `${zoomSlider.value}%`;
            applyImageTransform();
        });

        imageUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                fileNameDisplay.textContent = file.name;
                imageFrame.style.backgroundColor = '#E1001A';
                const reader = new FileReader();
                reader.onload = (ev) => {
                    bgImage.src = ev.target.result;
                    bgImage.style.display = 'block';
                    currentX = 0;
                    currentY = 0;
                    zoomLevel = 1;
                    zoomSlider.value = 100;
                    zoomValueDisplay.textContent = '100%';
                    applyImageTransform();
                };
                reader.readAsDataURL(file);
            } else {
                fileNameDisplay.textContent = '';
                bgImage.removeAttribute('src');
                bgImage.style.display = 'none';
                imageFrame.style.backgroundColor = '#E1001A';
            }
        });

        bgImage.addEventListener('mousedown', (e) => {
            if (bgImage.style.display === 'none' || !bgImage.getAttribute('src')) return;
            isDragging = true;
            startX = e.clientX - currentX;
            startY = e.clientY - currentY;
            e.preventDefault();
        });

        const onMouseMove = (e) => {
            if (!isDragging) return;
            currentX = e.clientX - startX;
            currentY = e.clientY - startY;
            applyImageTransform();
        };
        const onMouseUp = () => { isDragging = false; };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        updateColoration();
        updateLayout();

        return {
            updateLayout,
            getState,
            setState,
            cleanup: () => {
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
            }
        };
    }

    // Registre des constructeurs indépendants par modèle
    const TEMPLATE_BUILDERS = {
        titre: buildTitreTemplate,
        lead: buildLeadTemplate,
        texte_image: buildTexteImageTemplate,
        texte: buildTexteTemplate,
        image: buildImageTemplate,
        quote: buildQuoteTemplate,
        graphique: buildGraphiqueTemplate
    };

    // Création d'un espace de travail de slide avec sélecteur de modèle dynamique
    function createSlideWorkspace(slideIndex) {
        const workspace = document.createElement('div');
        workspace.className = 'slide-workspace';
        workspace.dataset.slide = slideIndex;

        const defaultTemplate = getDefaultTemplateForSlide(slideIndex);
        const isLocked = slideIndex === 1;

        const optionsHtml = TEMPLATE_OPTIONS.map((opt) => {
            const selectedAttr = opt.value === defaultTemplate ? 'selected' : '';
            const isOptionDisabled = Boolean(opt.disabled) || (!isLocked && opt.value === 'titre');
            const disabledAttr = isOptionDisabled ? 'disabled' : '';
            return `<option value="${opt.value}" ${selectedAttr} ${disabledAttr}>${opt.label}</option>`;
        }).join('');

        workspace.innerHTML = `
            <div class="controls">
                <h3 class="slide-panel-title">
                    <span class="slide-counter">Slide <span class="slide-num">${slideIndex}</span>/1</span>
                    <select class="slide-template-select" aria-label="Modèle de la slide ${slideIndex}" ${isLocked ? 'disabled title="Le modèle Titre est obligatoire pour la slide 1"' : ''}>
                        ${optionsHtml}
                    </select>
                </h3>
                <div class="template-controls-mount"></div>
            </div>

            <div class="slide-preview-column">
                <div class="preview-container"></div>
                <div class="slide-actions-row">
                    <button type="button" class="btn-duplicate-slide">Dupliquer</button>
                    <button type="button" class="btn-delete-slide" ${isLocked ? 'disabled title="La slide 1 ne peut pas être supprimée"' : ''}>Supprimer</button>
                    <button type="button" class="btn-export">Exporter slide ${slideIndex}/1</button>
                </div>
            </div>
        `;

        const templateSelect = workspace.querySelector('.slide-template-select');
        const controlsMount = workspace.querySelector('.template-controls-mount');
        const previewContainer = workspace.querySelector('.preview-container');
        const duplicateBtn = workspace.querySelector('.btn-duplicate-slide');
        const deleteBtn = workspace.querySelector('.btn-delete-slide');
        const downloadBtn = workspace.querySelector('.btn-export');

        let activeTemplateInstance = null;

        function applyTemplate(templateKey) {
            if (activeTemplateInstance && typeof activeTemplateInstance.cleanup === 'function') {
                activeTemplateInstance.cleanup();
            }

            const builder = TEMPLATE_BUILDERS[templateKey] || TEMPLATE_BUILDERS.texte;
            workspace.dataset.template = templateKey;
            templateSelect.value = templateKey;

            activeTemplateInstance = builder({
                slideIndex,
                workspace,
                controlsMount,
                previewContainer
            });

            workspace._updateTemplateLayout = activeTemplateInstance.updateLayout;
            workspace._getState = activeTemplateInstance.getState;
            workspace._setState = activeTemplateInstance.setState;
        }

        workspace._applyTemplate = applyTemplate;

        templateSelect.addEventListener('change', () => {
            if (isLocked) {
                templateSelect.value = 'titre';
                return;
            }
            const chosen = templateSelect.value;
            const optMeta = TEMPLATE_OPTIONS.find((o) => o.value === chosen);
            if (chosen === 'titre' || (optMeta && optMeta.disabled)) {
                templateSelect.value = workspace.dataset.template || defaultTemplate;
                return;
            }
            if (chosen === 'lead') {
                const count = parseInt(slideCountSelect.value, 10);
                const visibleOtherHasLead = getCurrentWorkspaces()
                    .slice(0, count)
                    .some((otherWs) => otherWs !== workspace && otherWs.dataset.template === 'lead');
                if (visibleOtherHasLead) {
                    templateSelect.value = workspace.dataset.template || 'texte';
                    return;
                }
            }
            applyTemplate(chosen);
            updateVisibleSlides();
        });

        // Duplication de la slide et de tout son contenu
        duplicateBtn.addEventListener('click', () => {
            duplicateSlideWorkspace(workspace);
        });

        // Suppression de la slide respective (même action que la corbeille)
        deleteBtn.addEventListener('click', () => {
            deleteSlideWorkspace(workspace);
        });

        // Export PNG individuel selon la position actuelle de cette slide
        downloadBtn.addEventListener('click', async () => {
            const totalSlides = parseInt(slideCountSelect.value, 10);
            const currentPosition = getCurrentWorkspaces().indexOf(workspace) + 1;
            try {
                await exportSingleSlide(previewContainer, currentPosition, totalSlides);
            } catch (err) {
                console.error("Erreur d'exportation html2canvas :", err);
                alert("L'exportation a échoué avec le message suivant :\n\n" + err.message);
            }
        });

        applyTemplate(defaultTemplate);

        return workspace;
    }

    function getCurrentWorkspaces() {
        return Array.from(slidesList.querySelectorAll('.slide-workspace'));
    }

    function syncSlideSeparators() {
        slidesList.querySelectorAll('.slide-separator').forEach((sep) => sep.remove());
        const count = parseInt(slideCountSelect.value, 10);
        const currentWorkspaces = getCurrentWorkspaces();

        currentWorkspaces.forEach((ws, idx) => {
            if (idx < count - 1) {
                const sep = document.createElement('hr');
                sep.className = 'slide-separator';
                ws.insertAdjacentElement('afterend', sep);
            }
        });
    }

    function clearDragIndicators() {
        thumbnailsStrip.querySelectorAll('.thumb-item').forEach((el) => {
            el.classList.remove('is-dragging', 'is-drag-over');
        });
        thumbTrashZone.classList.remove('is-drag-over');
    }

    function deleteSlideWorkspace(targetWorkspace) {
        if (!targetWorkspace || isLockedTitleSlide(targetWorkspace)) return;
        const currentCount = parseInt(slideCountSelect.value, 10);
        if (currentCount <= 1) return;

        slidesList.appendChild(targetWorkspace);
        const nextCount = Math.max(1, currentCount - 1);
        slideCountSelect.value = String(nextCount);
        updateVisibleSlides();
    }

    function duplicateSlideWorkspace(sourceWorkspace) {
        if (!sourceWorkspace) return;
        const currentCount = parseInt(slideCountSelect.value, 10);
        if (currentCount >= MAX_SLIDES) return;

        const currentWorkspaces = getCurrentWorkspaces();
        const targetWorkspace = currentWorkspaces[currentCount];
        if (!targetWorkspace) return;

        const sourceTemplate = sourceWorkspace.dataset.template || getDefaultTemplateForSlide(Number(sourceWorkspace.dataset.slide));
        const sourceState = typeof sourceWorkspace._getState === 'function' ? sourceWorkspace._getState() : null;

        // Insère la slide dupliquée juste après la slide source
        sourceWorkspace.insertAdjacentElement('afterend', targetWorkspace);

        // Reconstruit le même template et copie tout le contenu de la slide source
        if (typeof targetWorkspace._applyTemplate === 'function') {
            targetWorkspace._applyTemplate(sourceTemplate);
        }
        if (sourceState && typeof targetWorkspace._setState === 'function') {
            targetWorkspace._setState(sourceState);
        }

        const nextCount = currentCount + 1;
        slideCountSelect.value = String(nextCount);
        updateVisibleSlides();

        targetWorkspace.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Crée une miniature synchronisée en temps réel avec le .preview-container d'un workspace
    function attachLiveThumbnail(workspace) {
        const sourcePreview = workspace.querySelector('.preview-container');
        const thumbItem = document.createElement('div');
        const isLocked = isLockedTitleSlide(workspace);
        thumbItem.className = isLocked ? 'thumb-item is-locked' : 'thumb-item';
        thumbItem.draggable = !isLocked;

        const scaleStage = document.createElement('div');
        scaleStage.className = 'thumb-scale-stage';

        thumbItem.appendChild(scaleStage);
        workspace._thumbItem = thumbItem;

        function syncClone() {
            const clone = sourcePreview.cloneNode(true);
            scaleStage.innerHTML = '';
            scaleStage.appendChild(clone);
        }

        const observer = new MutationObserver(syncClone);
        observer.observe(sourcePreview, {
            childList: true,
            subtree: true,
            attributes: true,
            characterData: true
        });
        syncClone();

        thumbItem.addEventListener('click', () => {
            workspace.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        if (isLocked) {
            return;
        }

        thumbItem.addEventListener('dragstart', (e) => {
            draggedWorkspace = workspace;
            thumbItem.classList.add('is-dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', '');
        });

        thumbItem.addEventListener('dragend', () => {
            draggedWorkspace = null;
            clearDragIndicators();
        });

        thumbItem.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (!draggedWorkspace || draggedWorkspace === workspace) return;
            e.dataTransfer.dropEffect = 'move';
            thumbItem.classList.add('is-drag-over');
        });

        thumbItem.addEventListener('dragleave', () => {
            thumbItem.classList.remove('is-drag-over');
        });

        thumbItem.addEventListener('drop', (e) => {
            e.preventDefault();
            thumbItem.classList.remove('is-drag-over');
            if (!draggedWorkspace || draggedWorkspace === workspace) return;

            const currentOrder = getCurrentWorkspaces();
            const fromIndex = currentOrder.indexOf(draggedWorkspace);
            const toIndex = currentOrder.indexOf(workspace);

            if (fromIndex < toIndex) {
                slidesList.insertBefore(draggedWorkspace, workspace.nextSibling);
            } else {
                slidesList.insertBefore(draggedWorkspace, workspace);
            }

            updateVisibleSlides();
        });
    }

    // Zone de suppression via trashcan.png
    thumbTrashZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (!draggedWorkspace || isLockedTitleSlide(draggedWorkspace)) return;
        e.dataTransfer.dropEffect = 'move';
        thumbTrashZone.classList.add('is-drag-over');
    });

    thumbTrashZone.addEventListener('dragleave', () => {
        thumbTrashZone.classList.remove('is-drag-over');
    });

    thumbTrashZone.addEventListener('drop', (e) => {
        e.preventDefault();
        thumbTrashZone.classList.remove('is-drag-over');
        if (!draggedWorkspace || isLockedTitleSlide(draggedWorkspace)) return;

        const toDelete = draggedWorkspace;
        draggedWorkspace = null;
        clearDragIndicators();
        deleteSlideWorkspace(toDelete);
    });

    let draggedWorkspace = null;

    // Génère les 6 slides et leurs miniatures au chargement
    for (let i = 1; i <= MAX_SLIDES; i++) {
        const ws = createSlideWorkspace(i);
        slidesList.appendChild(ws);
        attachLiveThumbnail(ws);
    }

    // Met à jour l'affichage des slides, des miniatures, des séparateurs, des options Chapeau et de la numérotation "Slide X/Y"
    function updateVisibleSlides() {
        const count = parseInt(slideCountSelect.value, 10);
        const currentWorkspaces = getCurrentWorkspaces();

        // Vérifie si une slide visible utilise déjà le template "Chapeau"
        const leadOwnerWorkspace = currentWorkspaces
            .slice(0, count)
            .find((ws) => ws.dataset.template === 'lead');

        thumbnailsStrip.innerHTML = '';
        let hasDeletableVisibleSlide = false;

        currentWorkspaces.forEach((ws, idx) => {
            const displaySlideNum = idx + 1;
            const isHidden = idx >= count;
            ws.classList.toggle('is-hidden', isHidden);

            const slideCounter = ws.querySelector('.slide-counter');
            if (slideCounter) {
                slideCounter.innerHTML = `Slide <span class="slide-num">${displaySlideNum}</span>/${count}`;
            }

            const duplicateBtn = ws.querySelector('.btn-duplicate-slide');
            if (duplicateBtn) {
                const maxReached = count >= MAX_SLIDES;
                duplicateBtn.disabled = maxReached;
                duplicateBtn.title = maxReached
                    ? `Nombre maximum de slides atteint (${MAX_SLIDES})`
                    : 'Dupliquer cette slide et son contenu';
            }

            const deleteBtn = ws.querySelector('.btn-delete-slide');
            if (deleteBtn) {
                deleteBtn.textContent = 'Supprimer';
                deleteBtn.disabled = isLockedTitleSlide(ws) || count <= 1;
            }

            const exportBtn = ws.querySelector('.btn-export');
            if (exportBtn) {
                exportBtn.textContent = `Exporter slide ${displaySlideNum}/${count}`;
            }

            // Bloque/grise l'option "Chapeau" si une autre slide du projet l'utilise déjà
            const leadOption = ws.querySelector('.slide-template-select option[value="lead"]');
            if (leadOption) {
                const shouldDisableLead = Boolean(leadOwnerWorkspace && leadOwnerWorkspace !== ws);
                leadOption.disabled = shouldDisableLead;
            }

            if (!isHidden) {
                if (typeof ws._updateTemplateLayout === 'function') {
                    ws._updateTemplateLayout();
                }
                if (ws._thumbItem) {
                    const locked = isLockedTitleSlide(ws);
                    if (!locked) {
                        hasDeletableVisibleSlide = true;
                    }
                    const modelLabel = getTemplateLabel(ws.dataset.template || 'texte');
                    ws._thumbItem.title = locked
                        ? `Slide ${displaySlideNum}/${count} (${modelLabel}) — Verrouillée`
                        : `Slide ${displaySlideNum}/${count} (${modelLabel}) — Glisser pour déplacer ou supprimer`;
                    thumbnailsStrip.appendChild(ws._thumbItem);
                }
            }
        });

        syncSlideSeparators();

        thumbTrashZone.classList.toggle('is-visible', hasDeletableVisibleSlide);
        if (!hasDeletableVisibleSlide) {
            thumbTrashZone.classList.remove('is-drag-over');
        }

        // Désactive le bouton + quand le maximum de slides (6) est atteint
        addSlideBtn.disabled = count >= MAX_SLIDES;
    }

    // Ajout d'une slide via le bouton circulaire + au bas des slides
    addSlideBtn.addEventListener('click', () => {
        const currentCount = parseInt(slideCountSelect.value, 10);
        if (currentCount >= MAX_SLIDES) return;

        const nextCount = currentCount + 1;
        slideCountSelect.value = String(nextCount);
        updateVisibleSlides();

        const newWorkspace = getCurrentWorkspaces()[nextCount - 1];
        if (newWorkspace) {
            newWorkspace.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });

    // Exportation séquentielle de toutes les slides actives dans leur ordre actuel
    exportAllBtn.addEventListener('click', async () => {
        const count = parseInt(slideCountSelect.value, 10);
        const currentWorkspaces = getCurrentWorkspaces();
        const originalLabel = exportAllBtn.textContent;
        exportAllBtn.disabled = true;

        try {
            for (let i = 0; i < count; i++) {
                const slideNum = i + 1;
                exportAllBtn.textContent = `Exportation ${slideNum}/${count}...`;
                const previewContainer = currentWorkspaces[i].querySelector('.preview-container');
                await exportSingleSlide(previewContainer, slideNum, count);
                if (i < count - 1) {
                    await new Promise(resolve => setTimeout(resolve, 350));
                }
            }
        } catch (err) {
            console.error("Erreur lors de l'exportation globale :", err);
            alert("L'exportation a échoué avec le message suivant :\n\n" + err.message);
        } finally {
            exportAllBtn.disabled = false;
            exportAllBtn.textContent = originalLabel;
        }
    });

    slideCountSelect.addEventListener('change', updateVisibleSlides);

    // Initialisation à 1 slide visible
    updateVisibleSlides();
