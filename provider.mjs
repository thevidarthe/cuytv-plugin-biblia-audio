const pluginId = "cuytv-plugin-biblia-audio";
const title = "Biblia en audio";
const mediaKind = "audio";
const sources = new Set(["archive.org"]);
const authorized = (item) => item.license === "PDM-1.0" && typeof item.credit === "string" && item.credit.trim().length > 0;

const normalize = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");

function selectItems(catalog) {
    if (!Array.isArray(catalog.items)) throw new TypeError("El catálogo requiere items");
    return catalog.items.filter((item) => {
        if (typeof item?.id !== "string" || typeof item.title !== "string" ||
            !Array.isArray(item.genres) || item.kind !== mediaKind) return false;
        try {
            const url = new URL(item.videoUrl);
            return url.protocol === "https:" && !url.username && !url.password &&
                sources.has(url.hostname) && authorized(item);
        } catch {
            return false;
        }
    }).map((item) => ({ ...item, ref: pluginId + "/" + item.id }));
}

export const doors = {
    "home.getRows": (_params, catalog) => [{ id: pluginId, title, items: selectItems(catalog) }],
    "catalog.search": ({ query }, catalog) => {
        if (typeof query !== "string") throw new TypeError("La consulta debe ser texto");
        const term = normalize(query.trim());
        return selectItems(catalog).filter((item) => [item.title, ...item.genres]
            .some((field) => typeof field === "string" && normalize(field).includes(term)));
    }
};
