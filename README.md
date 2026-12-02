# Estética e Cosmética — Polo UniMB Maracanaú (Pré-Inscrição)

Landing page mobile-first de pré-inscrição criada para campanha de impulsionamento no Instagram do novo curso de **Estética e Cosmética** no **Polo UniMB Maracanaú**.

## O que inclui
- **Landing page otimizada para Instagram** (mobile-first, identidade visual oficial UniMB em vermelho e dourado, vídeo promocional e artes oficiais).
- **Coleta de Nome e WhatsApp** com máscara automática, captura de UTMs (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`) e redirecionamento automático para o WhatsApp da Consultoria Educacional `(85) 99735-0204` com mensagem personalizada.
- **Armazenamento isolado do CRM:** Os cadastros ficam salvos no bucket privado `pre-inscricoes/estetica-maracanau` do Supabase Storage (não altera nem mistura com `crm_leads`).
- **Painel Administrativo (`/admin`):** Lista em tempo real, busca, botão direto para chamar no WhatsApp e exportação em CSV compatível com Excel.
  - Senha padrão: `unimb2026` (configurável via variável de ambiente `ADMIN_PIN` na Vercel).

## Deploy na Vercel (Subdomínio próprio)
1. Importe este repositório na Vercel (`UniMB-sys/estetica-maracanau`).
2. Framework preset: **Vite** (já configurado com `vercel.json`).
3. Opcional: defina `ADMIN_PIN` nas Environment Variables da Vercel se desejar trocar a senha padrão do `/admin`.
4. Em **Settings → Domains**, adicione `estetica.centrounimb.edu.br` e configure o CNAME no DNS apontando para `cname.vercel-dns.com`.
