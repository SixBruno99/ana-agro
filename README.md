# Ana Carolina Marinho — Agronomia Medicinal

Landing page responsiva feita com React, TypeScript e Vite. Animações de rolagem usam GSAP/ScrollTrigger e Lenis; a ilustração botânica em Three.js é construída no navegador.

## Executar

```bash
npm install
npm run dev
```

Requer Node.js 20.19+ (ou 22.12+).

## Personalização

- O retrato profissional é carregado de `public/assets/images/self.jpeg`. Se o arquivo não estiver disponível, a página exibe um espaço reservado editorial.
- Quando disponível, informe o WhatsApp com DDI e DDD, somente dígitos, em `WHATSAPP_NUMBER` no início de `src/App.tsx`.
- Os links de verificação abrem a instituição formadora Santa Cannabis e o serviço oficial de validação de assinaturas digitais do ITI. A página não afirma que um certificado individual foi validado.
- O formulário prepara a mensagem no WhatsApp para revisão antes do envio.

```bash
npm run build
npm run preview
```
