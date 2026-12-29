# Decisions

Newest first: the date, the choice, the reason, and what was not chosen.

## 2026-12-29 - The browser makes the id of an added document

- **Choice:** the form sends an `id` with the type, the name and the file (`lib/documents/add-document.ts`). It is optional: without it, the server makes one. The document and its first file are saved in one transaction.
- **Reason:** the line shows in the table before the upload ends, and it keeps the same key after the save, so open details stay open. When the answer is lost on the way, Try again never adds a second document.
- **Not chosen:** a temporary key in the browser. It must be replaced after the save, and a second try adds the document twice.

## 2026-12-29 - A document that the advisor added has its own table

- **Choice:** the table `added_documents` says which documents an advisor added, and `documents.added_document_id` links each file to one of them. It is empty for a document that the onboarding asks for. The API finds a document by its `key`: the type for a required document, the id for an added one. Home and the submit ignore added documents.
- **Reason:** two added documents can have the same type, so the type can't find them. An old file of a document that is no longer needed would also look like an added document.
- **Not chosen:** a row for every document, also the required ones. The answers of the advisor already say which ones are required, and a second copy of that could be wrong.

## 2026-12-29 - A new file is saved first, and validated only when the advisor sends it

- **Choice:** after the submit, every document that the advisor uploads takes a new file, in any status. The file is saved as Uploaded, and nothing is validated. The advisor can check it, and remove it while it was not sent. The newest file gives the document its status, so a verified document with a new file needs action again.
- **Reason:** a file that was chosen by mistake went straight to the validation, and nobody could take it back. A verified document can also become old, for example an ID that expires.
- **Not chosen:** to validate each file at once, as before. To keep the old status until the new file is sent would hide that something is left to do.

## 2026-12-29 - The upload in Document Manager uses XMLHttpRequest

- **Choice:** Document Manager sends a file with `XMLHttpRequest`, and the onboarding keeps `fetch` (`lib/documents/client.ts`). Both use the same rules, time limit and errors.
- **Reason:** the page shows how much of the file was sent, and `fetch` can't say that.
- **Not chosen:** to change the onboarding too. It shows no progress, and its uploads work.

## 2026-12-29 - After the submit, four details can change

- **Choice:** after the submit, `PATCH /api/onboarding` accepts only the legal name, the date of birth, the address and the CRD number, and a required one can't become empty.
- **Reason:** a document can show something different from what the advisor typed, so they need a way to correct it. The other answers decide which documents are needed, and the package was already sent with them.
- **Not chosen:** to open the whole onboarding again. A document that is already verified could then change with no new check.

## 2026-12-29 - The server says when a check can start again

- **Choice:** each document has `canCheckAgain`, which the server works out from its own clock (`lib/verification/rules.ts`). `POST /api/documents/check/:id` starts the check with one conditional update, so two calls at the same time start one check.
- **Reason:** the clock of the browser can be wrong, and then the button would show too early or never.
- **Not chosen:** a timer in the browser. It starts from zero after each refresh.

## 2026-12-29 - One function decides which pages open

- **Choice:** `findRedirect` in `lib/onboarding/gate.ts` knows the pages that open with no onboarding, in a draft and after the submit. Every page asks it on the server. With no onboarding, every page except Identity opens the initial screen.
- **In the browser:** Next.js keeps the last pages, and another tab can have an old step open. `components/onboarding/open-home-after-submit.tsx` opens Home when the browser learns that the onboarding was submitted.
- **Not chosen:** `proxy.ts`. It would read the database before every request, also for the pages that don't need it.

## 2026-12-29 - The submit locks the onboarding, and the check runs after the answer

- **Choice:** the submit reads, checks and writes everything in one transaction, with the rows of the advisor locked (`submit` in `lib/onboarding/repository.ts`). The check of each file starts with `after()` from Next.js (`lib/verification/service.ts`), and saves its answer only when the document is still Checking.
- **Reason:** a save in another tab can't change a detail between the check and the submit, and two clicks submit once.
- **Limit:** when the server stops during a check, that document stays Checking until someone starts its check again.
- **Not chosen:** a queue. It survives a restart, but it is one more service, and here the check is a mock.

## 2026-12-29 - The answer about a document changes only that document

- **Choice:** the browser takes only the saved document from the answer of an upload or a signature, and keeps the rest of its state (`components/onboarding/use-onboarding.ts`). A read that started before the save is stopped.
- **Reason:** two uploads can run at the same time, and the older answer can arrive last. With the whole state from that answer, the other document went back to Needed.
- **Not chosen:** one upload at a time. The second one would wait for no reason, because each file is its own row.

## 2026-12-29 - A signature names the version of the form that was read

- **Choice:** `GET /api/forms/:type` answers the PDF with the header `Form-Version`, a hash of the details in it. `POST /api/forms/:type/signature` sends it back, and answers 409 when the details changed since then. The browser then opens the form again.
- **Reason:** with two tabs open, an advisor could read a form with one CRD number and sign a form with another one.
- **Not chosen:** to sign the PDF that the browser sends back. The server could not trust what is in it.

## 2026-12-29 - A changed detail and the old signature are saved together

- **Choice:** the save of the details also marks the signed forms that show them, in one transaction (`lib/onboarding/repository.ts`).
- **Reason:** if the second write failed alone, a form with old details would still say Signed.
- **Not chosen:** to compare the PDF with the details on each read. It needs a copy of the details in each signed row.

## 2026-12-29 - The PDFs have their own font

- **Choice:** every form embeds Inter, from `@expo-google-fonts/inter`, with `@pdf-lib/fontkit`, which `pdf-lib` needs to read a font file.
- **Reason:** the fonts that every PDF reader already has can't write names such as "Łukasz" or "Nguyễn", and `pdf-lib` fails on them.
- **Limit:** Inter has no Chinese, Japanese or Korean letters. Each PDF has about 360 KB.
- **Not chosen:** `next/font`, because it gives the font only to a web page, and a font file in this repository, because a package has its license and its version.

## 2026-12-28 - The answer of a save is the new state in the browser

- **Choice:** `POST` and `PATCH /api/onboarding` answer the whole state, and the browser puts it in its cache (`components/onboarding/use-onboarding.ts`).
- **Reason:** the step turns green and the time of the save shows at once, with one request.
- **Not chosen:** to mark the cache as old and read the state again after each save. It is a second request for the same data.

## 2026-12-28 - A cookie with the id of the advisor, and no login

- **Choice:** the first save sets the cookie `advisor_id`, which the code of the page can't read (`lib/onboarding/session.ts`). No page and no API answer has the id.
- **Reason:** the advisor can leave and come back in the same browser with no password.
- **Limit:** in another browser, or after the cookies are deleted, the advisor can't open their onboarding, and their email is already used. A real product needs a login.

## 2026-12-28 - The theme gives new values to the tokens of Toraline UI

- **Choice:** `app/theme.css` overrides the level 2 tokens in `:root`. The colors are the ones of the public site savvywealth.com. Near black is the main action, warm off-white is the page, gold is the focus, and green is only for something complete.
- **Reason:** every component of the library follows the theme with no change, and no component has a color of its own.
- **Fonts:** the site uses ABC Diatype and Big Caslon, which are paid. The app uses Inter for text and Libre Caslon Text for page titles, the closest free ones.
- **Not chosen:** `createTheme` of the tokens package. It writes the CSS from code, and this app has one theme, so a CSS file is simpler.
