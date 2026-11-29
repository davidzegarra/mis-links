
/* =====================================================
   SDZO SYSTEM 2.1

   ARCHIVO: videos.js

   MODULO DE VIDEOS Y TUTORIALES

   Funciones:
   - Video destacado en Inicio.
   - Biblioteca multimedia.
   - Reproductor YouTube y TikTok.
   - Miniaturas.
   - Buscador.
   - Filtros por categorias.
   - Detener reproduccion al salir.

   No modifica Matrix ni el area privada.
   ===================================================== */

(function () {

    "use strict";


    /* =================================================
       01. CATALOGO DE VIDEOS

       IMPORTANTE:

       En este apartado agregaremos los nuevos videos.

       platform: youtube o tiktok.
       videoId: identificador del video.
       title: titulo personalizado.
       category: categoria correspondiente.
       description: descripcion breve.
       featured: true para destacar en Inicio.
       ================================================= */

    const videos = [

        // VIDEO 01 - YOUTUBE

        {
            id: "video-01",

            platform: "youtube",

            videoId: "ip_3Jftttfg",

            title: "Video tecnológico destacado",

            category: "Tecnología",

            description:
                "Contenido audiovisual seleccionado para SDZO SYSTEM.",

            featured: true

        }

        // Aqui agregaremos los siguientes videos.

    ];


    /* =================================================
       02. CATEGORIAS DISPONIBLES
       ================================================= */

    const categories = [

        "Todos",

        "Tecnología",

        "Tutoriales",

        "Unboxing",

        "Ciberseguridad",

        "Proyectos",

        "Reviews",

        "Inteligencia artificial"

    ];


    /* =================================================
       03. ELEMENTOS HTML
       ================================================= */

    const $ = id => document.getElementById(id);

    const featured = $("featuredVideo");

    const player = $("videoPlayer");

    const info = $("videoInformation");

    const library = $("videoLibrary");

    const filters = $("videoFilters");

    const search = $("videoSearch");


    // Comprobar que existen los elementos necesarios.

    if (![featured, player, info, library, filters, search]
        .every(Boolean)) {

        return;

    }


    let selected =

        videos.find(video => video.featured) ||

        videos[0];


    let category = "Todos";

    let pending = false;

    const route = "#videos-tutoriales";


    /* =================================================
       04. FUNCION PARA CREAR ELEMENTOS HTML
       ================================================= */

    function el(tag, className, text) {

        const node = document.createElement(tag);

        if (className) {

            node.className = className;

        }

        if (text) {

            node.textContent = text;

        }

        return node;

    }


    /* =================================================
       05. TARJETAS Y MINIATURAS DE VIDEOS
       ================================================= */

    function card(video) {

        const button = el("button", "media-card");

        button.type = "button";

        button.setAttribute(
            "aria-label",
            "Abrir " + video.title
        );


        // Contenedor de miniatura.

        const thumb = el("div", "media-thumbnail");

        const img = el("img");


        // Obtener miniatura de YouTube.

        img.src = video.thumbnail ||

            (
                video.platform === "youtube"

                ? "https://i.ytimg.com/vi/" +
                  video.videoId +
                  "/hqdefault.jpg"

                : "img/portada-08.webp"
            );


        img.alt = video.title;

        img.loading = "lazy";

        img.decoding = "async";


        // Imagen alternativa si falla la miniatura.

        img.addEventListener("error", function () {

            img.src = "img/portada-08.webp";

        }, { once: true });


        // Boton visual de reproduccion.

        const play = el("span", "media-play", "▶");

        play.setAttribute("aria-hidden", "true");

        thumb.append(img, play);


        // Informacion de cada tarjeta.

        const content = el(
            "div",
            "media-card-content"
        );

        content.append(

            el("small", "", video.category),

            el("strong", "", video.title),

            el(
                "span",
                "",
                video.platform === "youtube"

                    ? "YouTube"

                    : "TikTok"
            )

        );


        button.append(thumb, content);


        // Abrir el video seleccionado.

        button.addEventListener("click", function () {

            selected = video;

            if (location.hash !== route) {

                pending = true;

                location.hash = route;

            } else {

                renderPlayer(true);

                player.scrollIntoView({

                    block: "start"

                });

            }

        });


        return button;

    }


    /* =================================================
       06. BIBLIOTECA Y BUSCADOR
       ================================================= */

    function renderLibrary() {

        const query = search.value

            .trim()

            .toLocaleLowerCase("es");


        const results = videos.filter(function (video) {

            const matchesCategory =

                category === "Todos" ||

                video.category === category;


            const text = (

                video.title + " " +

                video.description + " " +

                video.category

            ).toLocaleLowerCase("es");


            return matchesCategory &&

                text.includes(query);

        });


        library.replaceChildren(

            ...results.map(card)

        );


        if (!results.length) {

            library.append(

                el(
                    "p",
                    "",
                    "Todavía no hay videos para esta búsqueda o categoría."
                )

            );

        }

    }


    /* =================================================
       07. FILTROS DE CATEGORIAS
       ================================================= */

    function renderFilters() {

        filters.replaceChildren();


        const allCategories = [

            ...new Set([

                ...categories,

                ...videos.map(video => video.category)

            ])

        ];


        for (const item of allCategories) {

            const button = el(
                "button",
                "media-filter",
                item
            );

            button.type = "button";


            button.setAttribute(

                "aria-pressed",

                String(item === category)

            );


            button.classList.toggle(

                "active",

                item === category

            );


            button.addEventListener("click", function () {

                category = item;

                renderFilters();

                renderLibrary();

            });


            filters.append(button);

        }

    }


    /* =================================================
       08. REPRODUCTOR PRINCIPAL

       El reproductor solo se carga al ingresar
       a la seccion Videos y tutoriales.
       ================================================= */

    function renderPlayer(autoplay = false) {

        player.replaceChildren();

        info.replaceChildren();


        if (!selected) return;


        const video = selected;

        let src;

        let original;


        /* ---------------------------------------------
           REPRODUCTOR DE YOUTUBE
           Modo de privacidad mejorada.
        --------------------------------------------- */

        if (

            video.platform === "youtube" &&

            /^[A-Za-z0-9_-]{11}$/.test(video.videoId)

        ) {

            src =

                "https://www.youtube-nocookie.com/embed/" +

                video.videoId +

                "?playsinline=1&autoplay=" +

                Number(autoplay);


            original =

                "https://www.youtube.com/watch?v=" +

                video.videoId;

        }


        /* ---------------------------------------------
           REPRODUCTOR DE TIKTOK
        --------------------------------------------- */

        else if (

            video.platform === "tiktok" &&

            /^\d+$/.test(video.videoId)

        ) {

            src =

                "https://www.tiktok.com/player/v1/" +

                video.videoId +

                "?autoplay=" +

                Number(autoplay);


            original = video.url ||

                "https://www.tiktok.com/video/" +

                video.videoId;

        }


        /* Formato no compatible */

        else {

            player.textContent =

                "Video no compatible.";

            return;

        }


        // Crear reproductor externo.

        const frame = el("iframe");

        frame.title = video.title;

        frame.src = src;

        frame.allow =

            "autoplay; encrypted-media; " +

            "picture-in-picture; fullscreen";

        frame.allowFullscreen = true;

        frame.referrerPolicy =

            "strict-origin-when-cross-origin";


        player.append(frame);


        // Enlace alternativo a la plataforma original.

        const link = el(

            "a",

            "",

            "Ver en la plataforma original ↗"

        );


        link.href = original;

        link.target = "_blank";

        link.rel = "noopener noreferrer";


        // Mostrar informacion del video.

        info.append(

            el("h3", "", video.title),

            el("p", "", video.description),

            link

        );

    }


    /* =================================================
       09. CONTROL DE NAVEGACION

       Detiene el video al salir de la biblioteca
       eliminando el reproductor externo.
       ================================================= */

    function navigate() {

        if (location.hash === route) {

            renderPlayer(pending);

            pending = false;

        } else {

            player.replaceChildren();

            pending = false;

        }

    }


    /* =================================================
       10. INICIALIZACION DEL MODULO
       ================================================= */

    // Crear tarjeta destacada en Inicio.

    if (selected) {

        featured.append(card(selected));

    }


    // Activar buscador.

    search.addEventListener(

        "input",

        renderLibrary

    );


    // Mostrar filtros y biblioteca.

    renderFilters();

    renderLibrary();


    // Detectar cambios de seccion.

    window.addEventListener(

        "hashchange",

        navigate

    );


    navigate();


})();

/* FIN DEL ARCHIVO VIDEOS.JS */

