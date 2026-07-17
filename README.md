# Multi-column Song View

Uma extensão do VS Code para ler letras de músicas e arquivos de cifras em TXT
em colunas contínuas, no estilo de jornal. É especialmente útil para músicas
longas: reduz a necessidade de rolagem vertical e permite visualizar mais
trechos da letra e das cifras ao mesmo tempo.

The extension displays long song lyrics and chord charts from TXT files in
continuous newspaper-style columns. The preview follows the active VS Code
theme and updates immediately while the original document is edited.

## Recursos

- fluxo contínuo do texto entre múltiplas colunas;
- controles de largura das colunas, espaçamento e tamanho da fonte;
- preservação de espaços, tabs e quebras de linha usados em cifras;
- atualização automática enquanto o arquivo original é editado;
- compatibilidade com arquivos de texto e documentos sem linguagem específica.

## Run locally

1. Open this directory by itself in VS Code.
2. Press `F5` and choose **Run Multi-column View**.
3. In the Extension Development Host, open a long text file.
4. Execute **Multi-column View: Open in Multi-column View** pela Command Palette,
   ou use o ícone de colunas na barra de título do editor.

Use the toolbar sliders to change the column width, gap, and font size. Default
values can also be changed under `multicolumnView` in VS Code Settings.

A área em colunas é somente leitura. Continue editando no editor original; as
alterações aparecem imediatamente na visualização.

## Instalação por VSIX

Baixe o arquivo `.vsix` da página de Releases e execute **Extensions: Install
from VSIX...** na Command Palette do VS Code.

## Licença

MIT
