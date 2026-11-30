async function loadTemplate(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Could not load ${path}: HTTP ${response.status}`);
    }
    return response.text();
}

async function applyHead(markup) {
    const head = document.createElement("template");
    head.innerHTML = markup;
    const styles = [...head.content.querySelectorAll('link[rel="stylesheet"]')];
    const loaded = styles.map(link => new Promise(resolve => {
        link.addEventListener("load", resolve, { once: true });
        link.addEventListener("error", resolve, { once: true });
    }));
    document.head.append(head.content);
    await Promise.all(loaded);
}

async function renderPage() {
    const article = document.querySelector("article");

    try {
        const [head, body] = await Promise.all([
            loadTemplate("/template/template.head?v=5"),
            loadTemplate("/template/template.body?v=5")
        ]);

        const layout = document.createElement("template");
        layout.innerHTML = body;
        const content = layout.content.querySelector("#content .article");
        await applyHead(head);
        content.classList.toggle("archive", article.classList.contains("archive"));
        content.append(...article.childNodes);
        document.body.style.opacity = "0";
        document.body.replaceChildren(layout.content);
        prepareCategories(content);
        highlightCode(content);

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

function highlightCode(content) {
    if (!content.querySelector(".prettyprint")) {
        return;
    }

    const script = document.createElement("script");
    script.src = "/vendor/code-prettify-0.1.0/prettify.js";
    script.addEventListener("load", () => window.PR.prettyPrint(undefined, content), { once: true });
    document.body.append(script);
}

function prepareCategories(content) {
    const entries = [...content.querySelectorAll(".archive-entry")];
    if (entries.length === 0) {
        return;
    }

    document.querySelector("#backToIndex").hidden = true;
    const topics = document.querySelector("#topics");
    content.querySelector("h1").after(topics);
    topics.hidden = false;

    const filters = [...topics.querySelectorAll("button")];
    filters.forEach(filter => {
        const category = filter.dataset.category;
        const matches = entries.filter(entry =>
            category === "all" || entry.dataset.categories.split(" ").includes(category)
        );
        if (matches.length === 0) {
            return;
        }

        filter.hidden = false;
        filter.addEventListener("click", () => {
            filters.forEach(button => button.setAttribute("aria-pressed", button === filter));
            entries.forEach(entry => {
                entry.hidden = !matches.includes(entry);
            });
        });
    });
}

renderPage();
