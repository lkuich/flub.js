import {
  Box,
  Btn,
  Column,
  ErrorBoundary,
  For,
  Img,
  Link,
  ManagedForm,
  Row,
  Show,
  Text,
  TextInput,
  mount,
  resource,
  signal,
} from "/src/index.ts";

const flubGithub = "https://github.com/lkuich/flub.js";

mount(document.body, Main);

function Main() {
  return ErrorBoundary({
    children: SearchApp,
    fallback: (error, reset) =>
      Column({
        gap: 12,
        align: "center",
        children: [
          Text({
            class: "error",
            children: error instanceof Error ? error.message : "Search failed",
          }),
          Btn({ children: "Try again", onClick: reset }),
        ],
      }),
  });
}

function SearchApp() {
  const search = signal("mountains");
  const books = resource(search, async (query, { signal: abortSignal }) => {
    const url = new URL("https://openlibrary.org/search.json");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", "24");
    url.searchParams.set("fields", "key,title,cover_i");

    const response = await fetch(url, { signal: abortSignal });
    if (!response.ok) throw new Error(`Search failed (${response.status})`);
    const result = await response.json();
    return result.docs.filter((book) => book.cover_i);
  });

  return Column({
    gap: 20,
    align: "center",
    children: [
      Text({
        as: "h1",
        children: [
          "SnapShot in ",
          Link({ children: "flub.js", href: flubGithub }),
        ],
      }),
      ManagedForm({
        class: "search-form",
        fields: TextInput({
          name: "search",
          placeholder: "Search books",
          class: "search-input",
        }),
        children: Btn({ type: "submit", children: "Search" }),
        onSubmit: (_event, values) => {
          if (typeof values.search === "string" && values.search.trim())
            search.set(values.search.trim());
        },
      }),
      Row({
        gap: 12,
        children: ["Mountains", "Beaches", "Birds", "Food"].map((term) =>
          Btn({
            children: term,
            onClick: () => search.set(term.toLowerCase()),
          }),
        ),
      }),
      Text({ as: "h2", children: () => `${search()} books` }),
      Show(books.loading, () => Text({ children: "Loading…" })),
      Box({
        class: "grid",
        children: For(
          () => books.value() ?? [],
          (book) =>
            Link({
              href: () => `https://openlibrary.org${book().key}`,
              target: "_blank",
              children: Img({
                src: () =>
                  `https://covers.openlibrary.org/b/id/${book().cover_i}-M.jpg`,
                alt: () => book().title,
              }),
            }),
          { key: (book) => book.key },
        ),
      }),
    ],
  });
}
