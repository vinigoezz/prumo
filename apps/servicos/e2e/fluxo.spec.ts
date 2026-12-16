import { expect, test, type Page } from "@playwright/test";

/**
 * Fluxo principal do site Serviços, com a empresa de demonstração (pnpm db:seed).
 * Rode o seed antes: os testes mudam os dados da demo e rodam em sequência.
 */
test.describe.configure({ mode: "serial" });

const DEMO = { email: "demo@prumo.app", senha: "demo123" };

async function entrar(page: Page) {
  await page.goto("/entrar");
  await page.fill("#email", DEMO.email);
  await page.fill("#password", DEMO.senha);
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/\/hoje/);
}

test("senha errada mostra erro e mantém o e-mail digitado", async ({ page }) => {
  await page.goto("/entrar");
  await page.fill("#email", DEMO.email);
  await page.fill("#password", "errada");
  await page.click("button[type=submit]");
  await expect(page.getByText("E-mail ou senha incorretos")).toBeVisible();
  await expect(page.locator("#email")).toHaveValue(DEMO.email);
});

test("concluir com 'ficou devendo' lança a cobrança (RN-S2)", async ({ page }) => {
  await entrar(page);
  const linha = page.locator("main li", { hasText: "Rafael Souza" }).first();
  await linha.locator("summary").click();
  await linha.getByRole("button", { name: "Ficou devendo" }).click();
  await expect(page.locator("main li", { hasText: "Rafael Souza" }).first()).toContainText(/feito/i);

  await page.goto("/devendo");
  await expect(page.locator("main")).toContainText("Rafael Souza");
});

test("lembrete abre o WhatsApp com a mensagem pronta (RN-14)", async ({ page }) => {
  await entrar(page);
  const href = await page
    .locator("main li", { hasText: "Pedro Almeida" })
    .first()
    .getByRole("link", { name: /Lembrar/ })
    .getAttribute("href");
  expect(href).toMatch(/^https:\/\/wa\.me\/55\d+\?text=/);
});

test("marcar horário com cliente novo", async ({ page }) => {
  await entrar(page);
  await page.goto("/agenda/novo");
  await page.selectOption("#clientId", "novo");
  await page.fill("#newClientName", "Bruno Teste");
  await page.fill("#newClientPhone", "(11) 91111-2222");
  await page.locator("label", { hasText: "Escova" }).click();
  await page.fill("#time", "18:30");
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/\/agenda\?dia=/);
  await expect(page.locator("main")).toContainText("Bruno Teste");
});

test("dar baixa em cobrança tira o cliente da lista", async ({ page }) => {
  await entrar(page);
  await page.goto("/devendo");
  const grupo = page.locator("main li", { hasText: "Marcos Vinícius" }).first();
  await grupo.getByRole("button", { name: "Recebi" }).first().click();
  await expect(page.locator("ul.space-y-8")).not.toContainText("Marcos Vinícius");
});

test("importar clientes colando da planilha", async ({ page }) => {
  await entrar(page);
  await page.goto("/clientes/importar");
  await page.fill("#text", "Nome\tTelefone\nJoana Dias\t(11) 97777-0000\nPaulo Reis; 11 96666-1111\nSem Fone");
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/importados=3/);
  await expect(page.locator("main")).toContainText("Joana Dias");
});

test("exportar dados gera CSV (RN-13)", async ({ page }) => {
  await entrar(page);
  const r = await page.request.get("/exportar");
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toContain("text/csv");
  expect(await r.text()).toContain("CLIENTES");
});

test("uma empresa não enxerga dados de outra (RN-01)", async ({ page, browser }) => {
  await entrar(page);
  await page.goto("/clientes");
  await page.getByRole("link", { name: /Rafael Souza/ }).click();
  await expect(page).toHaveURL(/\/clientes\/[0-9a-f-]{36}$/);
  const urlDoCliente = page.url();

  const outra = await browser.newContext();
  const p2 = await outra.newPage();
  await p2.goto("/criar-conta");
  await p2.locator("label", { hasText: "Clínica" }).click();
  await p2.fill("#business", "Clínica Bem Estar");
  await p2.fill("#name", "Ana Ribeiro");
  await p2.fill("#email", `ana+${Date.now()}@teste.com`);
  await p2.fill("#password", "segredo1");
  await p2.click("button[type=submit]");
  await expect(p2).toHaveURL(/\/hoje\?bemvindo=1/);

  await p2.goto("/clientes");
  await expect(p2.locator("main")).not.toContainText("Rafael");
  const resp = await p2.goto(urlDoCliente);
  expect(resp?.status()).toBe(404);

  await p2.goto("/servicos");
  await expect(p2.locator("main")).toContainText("Consulta");
  await expect(p2.locator("main")).not.toContainText("Barba");
  await outra.close();
});
