async function loadTemplate(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Could not load ${path}: HTTP ${response.status}`);
    }
    return response.text();
}

async function renderPage() {
    const article = document.querySelector("article");

    try {
        const [head, body] = await Promise.all([
            loadTemplate("/template/template.head?v=2"),
            loadTemplate("/template/template.body")
        ]);

        const layout = document.createElement("template");
        layout.innerHTML = body;
        const content = layout.content.querySelector("#content .article");
        const highlighter = layout.content.querySelector("script[src]");
        const highlighterScript = document.createElement("script");
        highlighterScript.src = highlighter.getAttribute("src");
        highlighter.remove();

        content.append(...article.childNodes);
        document.head.insertAdjacentHTML("beforeend", head);
        document.body.style.opacity = "0";
        document.body.replaceChildren(layout.content);
        prepareCategories(content);
        document.body.append(highlighterScript);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.body.style.opacity = "1";
            });
        });
    } catch (error) {
        article.style.opacity = "1";
        document.body.style.opacity = "1";
        console.error(error);
    }
}

function prepareCategories(content) {
    const cards = [...content.querySelectorAll(".article-banner")];
    document.querySelectorAll("#sideBar .categoryFilter").forEach(filter => {
        const category = filter.classList[2];
        const matchingCards = cards.filter(card => card.getElementsByClassName(category).length);

        if (matchingCards.length > 0) {
            filter.style.display = "inline";
            filter.nextElementSibling.textContent = matchingCards.length;
            filter.addEventListener("click", () => {
                cards.forEach(card => {
                    card.hidden = !matchingCards.includes(card);
                });
            });
        }
    });
}

renderPage();
