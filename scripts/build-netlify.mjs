// Build sans dépendances ; aucune publication, aucun appel réseau.
// Usage: node scripts/build-netlify.mjs [--test-form]
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const out = join(root, 'dist-netlify');
const args = process.argv.slice(2);
if (args.some(a => a !== '--test-form')) throw new Error('Mode non autorisé : recette uniquement.');
const testForm = args.includes('--test-form');
await rm(out,{recursive:true,force:true});
for (const path of ["index.html","agence/index.html","creation-site-internet/index.html","reseaux-sociaux/index.html","solutions-sur-mesure/index.html","photo-identite/index.html","realisations/index.html","contact/index.html","mentions-legales/index.html","confidentialite/index.html","cgv/index.html","404.html","assets/v2.css","assets/v2.js","assets/brand-v2.svg","assets/portfolio-usap.png","assets/portfolio-evidanse.webp","robots.txt","sitemap.xml"]) {
  const target = join(out,path); await mkdir(dirname(target),{recursive:true}); await copyFile(join(root,path),target);
}
await writeFile(join(out,'_headers'),"/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; style-src 'self'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'\n");
if (testForm) {
  const contactPath = join(out,'contact/index.html');
  let contact = await readFile(contactPath,'utf8');
  const before = '<form class="form" id="quote" method="post" action="./" data-mode="simulation"><fieldset class="quote-fields" id="quote-fields" disabled>';
  const after = '<form class="form" id="quote" name="devis-recette" method="POST" action="/merci/" data-mode="netlify" data-netlify="true" netlify-honeypot="bot-field"><input type="hidden" name="form-name" value="devis-recette"><p hidden><label>Ne pas remplir<input name="bot-field" tabindex="-1" autocomplete="off"></label></p><fieldset class="quote-fields" id="quote-fields">';
  if (!contact.includes(before)) throw new Error('Formulaire source inattendu.');
  contact = contact.replace(before,after)
    .replace('Version de test : utilisez des informations fictives. Le formulaire ne transmet ni ne conserve aucune donnée.','Recette de transmission : utilisez exclusivement des informations fictives. Cette demande de test sera transmise au service Netlify Forms.')
    .replace('Tester la demande de devis','Envoyer une demande fictive de recette')
    .replace('Le formulaire de test est désactivé sans JavaScript. Pour un vrai contact, utilisez le lien e-mail ou le téléphone à gauche.','Le formulaire de recette fonctionne aussi sans JavaScript.');
  await writeFile(contactPath,contact);
  await mkdir(join(out,'merci'),{recursive:true});
  await writeFile(join(out,'merci/index.html'),"<!doctype html><html lang=\"fr\" data-preview=\"true\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>Demande de test reçue | Brothers Studios</title><link rel=\"stylesheet\" href=\"/assets/v2.css\"></head><body><main class=\"section\"><div class=\"wrap\"><span class=\"eyebrow\">Brothers Studios</span><h1>Demande de test reçue</h1><p class=\"lead\">Le service a accepté votre demande de recette. Vérifiez maintenant sa présence dans le tableau de bord et dans la boîte de réception. Ne transmettez que des données fictives.</p><div class=\"actions\"><a class=\"btn primary\" href=\"/\">Retour à l’accueil</a><a class=\"btn ghost\" href=\"/contact/\">Contact</a></div></div></main></body></html>\n");
  const privacyPath = join(out,'confidentialite/index.html');
  let privacy = await readFile(privacyPath,'utf8');
  privacy = privacy.replace('Le formulaire de cette prévisualisation ne transmet et n’enregistre aucune donnée. Utilisez des informations fictives.','Le formulaire de recette transmet les données fictives à Netlify Forms, où elles peuvent être conservées et notifiées par e-mail aux personnes habilitées. N’utilisez aucune donnée personnelle réelle. Les données de recette doivent être supprimées après le test.');
  await writeFile(privacyPath,privacy);
}
console.log('Dossier local dist-netlify préparé ; aucune publication. Mode : '+(testForm?'recette de formulaire':'simulation sans envoi')+'. Indexation bloquée.');
