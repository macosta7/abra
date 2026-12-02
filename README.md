# abra 💐

Uma surpresinha no navegador:

1. tela preta com uma frase sendo digitada → **toque**
2. aparece um envelope → **toque** e ele abre, revelando a carta
3. 3s depois de ler, surge discretamente **"ah, e mais uma coisa..."** → **toque**
4. outra frase na tela preta → **toque na tela**
5. um buquê de flores em ASCII cresce na tela (tocar de novo replanta)

## Editar os textos

Todas as frases ficam no topo de [`script.js`](script.js), no objeto `CONFIG`:

| campo            | onde aparece                               |
| ---------------- | ------------------------------------------ |
| `intro`          | primeira frase na tela preta               |
| `letter`         | saudação, parágrafos e assinatura da carta |
| `oneMoreLabel`   | o botão "ah, e mais uma coisa..."          |
| `oneMoreDelayMs` | quanto tempo esperar antes do botão        |
| `extra`          | frase depois do botão                      |
| `bouquetCaption` | legenda embaixo do buquê (`""` = nenhuma)  |

## Rodar

É só HTML/CSS/JS, sem build. Abra o `index.html` no navegador, ou:

```bash
python3 -m http.server 8000
# http://localhost:8000
```
