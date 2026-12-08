# Tela de Carregamento

Vitrine de loaders em CSS com prévia ao vivo e código pronto para copiar.

## O que mudou

- Quatro animações: anel, pontos, barras e pulso.
- Controle de velocidade, pausa e prévia que respeita a preferência por movimento reduzido.
- Cópia do HTML e do CSS gerados para a configuração atual.

## Como visualizar

- Página do projeto, quando o GitHub Pages estiver ativo: [Tela de Carregamento](https://httpsdebs.github.io/teladecarregamento/).
- Para publicar por branch, abra **Settings → Pages**, selecione **Deploy from a branch** e escolha `main` com a pasta `/(root)`. Se já houver um workflow de Pages configurado, mantenha a origem em **GitHub Actions**.
- Para testar localmente, execute `python3 -m http.server 8000` na raiz e visite [localhost:8000](http://localhost:8000).

## Versão original

[Abrir a versão original](./Projeto%20JS/tab_geral.html).

## Túnel hiperespacial

A experiência principal projeta estrelas em perspectivas diferentes usando Canvas 2D. Os controles mudam a velocidade de dobra, o número de estrelas e a cor dos feixes. Um toque desloca o ponto de fuga. A animação pausa fora da tela, em abas ocultas e quando o usuário a pausa. Com movimento reduzido, o túnel permanece estático e os controles continuam disponíveis. Os quatro loaders CSS preservam prévia, velocidade, pausa e cópia de HTML e CSS.
