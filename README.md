# Tela de Carregamento

Vitrine de loaders em CSS com prévia ao vivo e código pronto para copiar.

## O que mudou

- Seis loaders autorais com ajuste de cor e escala.
- Controle de velocidade, pausa e prévia que respeita a preferência por movimento reduzido.
- Cópia do HTML e do CSS gerados para a configuração atual.

## Como visualizar

- Página do projeto, quando o GitHub Pages estiver ativo: [Tela de Carregamento](https://httpsdebs.github.io/teladecarregamento/).
- Para publicar por branch, abra **Settings → Pages**, selecione **Deploy from a branch** e escolha `main` com a pasta `/(root)`. Se já houver um workflow de Pages configurado, mantenha a origem em **GitHub Actions**.
- Para testar localmente, execute `python3 -m http.server 8000` na raiz e visite [localhost:8000](http://localhost:8000).

## Versão original

[Abrir a versão original](./Projeto%20JS/tab_geral.html).

## Túnel hiperespacial

A experiência principal projeta estrelas em perspectivas diferentes usando Canvas 2D. Os controles mudam a velocidade de dobra, o número de estrelas e a cor dos feixes. Um toque desloca o ponto de fuga. A animação pausa fora da tela, em abas ocultas e quando o usuário a pausa. Com movimento reduzido, o túnel permanece estático e os controles continuam disponíveis. Os seis loaders têm prévia, velocidade, pausa e cópia de HTML e CSS.

## Dobra espacial e banco de loaders

O túnel combina um shader WebGL para o vórtice e Canvas 2D para estrelas em perspectiva. Quando WebGL não está disponível, o vórtice usa Canvas. A dobra vai de 1× a 10× e modula a aceleração, os feixes, a aberração cromática e uma simulação visual do desvio Doppler. O som da turbina é sintetizado em Web Audio e só toca se for ligado no cabeçalho.

O banco oferece Núcleo Quântico, Mercúrio Líquido, Matriz Isométrica, Hélice de DNA, Glitch Espectral e Órbita Gravitacional. Ajuste cor, escala e velocidade. O botão de cópia gera um trecho HTML/CSS independente e inclui movimento reduzido.
