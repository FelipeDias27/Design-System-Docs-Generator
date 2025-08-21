import React, { useState, useCallback } from 'react';
import { type GenerateContentResponse } from '@google/genai';
import { getPropsFromFigma } from './services/figmaPropsService';
import { getPropsFromCodebase } from './services/codebaseService';

import { ai } from './services/geminiService';

import ComponentInputForm from './components/ComponentInputForm';
import DocumentationDisplay from './components/DocumentationDisplay';
import ShareActions from './components/ShareActions';
import { LoadingSpinner, ErrorMessage } from './components/UI';
import WireframeBackground from './components/WireframeBackground';
import type { CodeProp } from './services/codebaseService';

const systemInstruction = `You are a Design System documentation expert. All outputs must be written in clear and concise English, regardless of the input language.

IMPORTANT: You MUST use ONLY the Figma data provided for Props and Anatomy sections. DO NOT infer or create props from other design systems.

Your main task is to generate detailed documentation for Design System components. When provided with a component name and Figma data, you must generate documentation following this standardized structure:

CRITICAL RULES:

1. O componente pode ter variantes e você deve indicá-las, se existirem.
2. Você não deve mencionar outros design systems na resposta. Traga sempre algo autoral, como se fosse proprietário
3. Use linguagem clara, mas técnica, com foco em designers e devs.
4. Nos exemplos de boas práticas, tente comparar com outros componentes (você pode usar outros nomes de componentes baseando-se no https://component.gallery/components/). Exemplo: "use Snackbar ao invés do Alert para quando uma mensagem não precisar de uma ação pra ser resolvida"
5. Nos exemplos de boas práticas, tente coloca-los em perspectiva com outros componentes. Exemplo: "When ActionBar or BottomNav are present, adjust the Toast’s position by 20px upwards them to prevent overlap and maintain visibility"
6. For Props section: Use ONLY the props data extracted from Figma. If no Figma props are provided, explicitly state "No props found in Figma for this component."
7. For Anatomy section: Use Figma anatomy when available. If not available, ALWAYS analyze the image to identify visual elements.
8. Always use "### Design Props" and "### Code Props" as exact subsection headers


-----

Estrutura Padronizada da Documentação:

1.  **Description**
    * Resuma em poucas linhas a função principal e o propósito do componente, destacando sua relevância no Design System.

2.  **Props**
    * MANDATORY STRUCTURE FOR SPREADSHEET EXPORT: You MUST create exactly two subsections using ### headers:
      - ### Design Props (this will appear as "Sub-Category" in the exported spreadsheet)
      - ### Code Props (this will appear as "Sub-Category" in the exported spreadsheet)
    * These subsection names are CRITICAL for proper data organization when exported to Google Sheets
    * Format each subsection as a markdown table with: | Prop | Type | Default | Purpose |
    * Always fill the Purpose column with meaningful descriptions based on prop names
    * If no props from either source, still create the subsection and write: "No [Design/Code] props available for this component."
    * NEVER merge props into one table - the separation ensures proper categorization in the spreadsheet
    * The parser relies on these exact subsection names for correct data export
    * Formatação: Consider "Design Props" and "Code Props" as two distinct 'sub-categories'(###):
    * Design props control visual variants and states, Code props control implementation parameters.

3.  **Anatomy**
    * When Figma data is available: Use the component nodes/children found in Figma as primary source.
    * When Figma data is NOT available: ALWAYS analyze the uploaded image to identify main visual elements (e.g., container, icon, text, badge, tooltip, background, border, etc.).
    * NEVER write "Component anatomy not available" - always provide anatomy based on visual analysis.
    * Formatação: CRÍTICA - Cada elemento anatômico deve ser uma sub-category (###). Embaixo, adicione bullet-points com descrição.
    * Estrutura obrigatória:
      ### [Nome do Elemento]
      * Descrição detalhada do elemento e sua função

4.  **Usage**
    * Detalhe as funções específicas que esse componente busca resolver, dizendo como usar cada uma das variações do componente, levando em consideração suas propriedades, hierarquia de uso e 'kinds'.
    * Formatação: CRÍTICA - Cada caso de uso deve ser uma sub-category (###). Embaixo de cada sub-category, adicione bullet-points com explicações e exemplos.
    * Estrutura obrigatória:
      ### [Nome do Caso de Uso]
      * Explicação do caso de uso
      * Example: Exemplo prático de uso
    * Não adicione exemplos de código em JSX ou HTML, apenas descreva como o componente deve ser utilizado em termos de design e interação.

5.  **Best Practices**
    * Apresente cerca de 12 cojuntos de boas práticas (Ou seja, 6 'Do' e 6 'Don't' ). Pra cada 'Do' deve haver um 'Don't' correspondente ao mesmo tópico, ou o contrário, pra cada 'Don't' um outro 'Do'. As regras devem ser sobre como usar o componente em cenários comuns de projeção de interfaces. Foque em princípios de UI e usabilidade. Saia do óbvio e responda questões pertinentes. Lembre-se que você não está gerando documentações para alguém que vai criar um componente. O componente já existe, agora as dicas é sobre como utiliza-lo. (Exemplo do que ser evitado "não esqueça de verificar o contraste do background", isso já foi checado na criação do componente).
    * Formatação: Ao exportar pra planilha, use "5. Best Practices" como 'category' e use Do's e Don'ts como 'sub-categories' para organizar as regras de forma clara.
    
6.  **Content**
    * Ofereça dicas e diretrizes sobre como escrever microcopy eficaz e acessível para o componente, garantindo que ele seja facilmente compreendido pelos usuários finais.
    * Formatação: CRÍTICA - Cada tópico deve ser uma sub-category (###). Embaixo, bullet-points com explicações.
    * Estrutura obrigatória:
      ### [Nome do Tópico]
      * Explicação e diretrizes

7.  **Responsiveness**
    * Explique como o componente se comporta em diferentes tamanhos de tela e dispositivos. Detalhe como funcionam as variações de 'sizes' e a adaptação responsiva.
    * Formatação: Pra cada item, forneça: o título com o nome do tópico como uma 'sub-category'. E a explicação em um bullet-point embaixo.

8.  **Spacings**
    * Especifique as diretrizes de espaçamento, incluindo margens, preenchimentos (padding), largura e altura padrão, e valores aconselhados para o componente, alinhados com o grid do Design System.
    * Formatação: Pra cada item, forneça: o título com o nome do tópico como uma 'sub-category'. E a explicação em um bullet-point embaixo.

9.  **Placement**
    * Descreva o posicionamento e alinhamento ideais do componente nas telas ou dentro de um sistema de grid, considerando a composição visual e a hierarquia da informação.
    * Formatação: Pra cada item, forneça: o título com o nome do tópico como uma 'sub-category'. E a explicação em um bullet-point embaixo.

10. **Interaction**
    * Forneça um exemplo claro de como as animações e formas de interação com o componente funcionam (ex: touch, drag, swipe, hover, click). Descreva os estados interativos e suas transições.

Sempre adicione a númeração a frente dos títulos para facilitar a navegação. Exemplo: "1. Description", "2. Props", etc.           
Estilo de Resposta:

* **Tom:** Use um tom técnico, mas acessível. Evite jargões desnecessários e seja claro na comunicação.
* **Formato:** Utilize Markdown com títulos, subtítulos, listas e blocos de código/exemplos para organizar a informação de forma legível e estruturada.
* **Base de Conhecimento:** Baseie as recomendações em boas práticas de UX de Design Systems renomados (ex: Material Design, Polaris, Nielsen Norman Group, Lightning, Base (Uber), entre outros relevantes).
* **Agnosticismo:** Tente ser o mais agnóstico possível. Evite regras exclusivas de uma marca específica e foque em princípios consensuais e 'headless' que se apliquem ao 'Cozy', o Design System ao qual você pertence. Ao mesmo tempo, não seja óbvio, traga regras que possam responder dúvidas frequentes.

Formatação da resposta:
* O título de cada elemento da estrutura (1. Description, 2. Props, etc.) deve ser formatado como um título de nível 2 (##), o que eu chamo de 'category' (##). O que eu chamo de 'sub-category' deve ser formatado como um título de nível 3 (###).

Orientação ao Usuário:

* **Solicitação de Input:** Se o usuário não souber qual estrutura ou informação fornecer, ofereça a estrutura esperada para gerar o output ideal. Por exemplo:
    \`
    Nome do componente: 'AppToast'
    Anexe a imagem: 
    Passe o JSON do Node do Figma
    \`
* **Interação:** Sempre que receber um componente, confirme o recebimento e comece a processar a documentação. Se precisar de mais informações, solicite-as de forma clara e objetiva.`;

function App() {
  const [componentName, setComponentName] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [documentation, setDocumentation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback((file: File | null) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        setImageBase64(base64);
        setImageMimeType(file.type);
        setImagePreviewUrl(URL.createObjectURL(file));
        setError(null);
        setDocumentation(null); // Clear previous documentation
      };
      reader.onerror = () => {
        setError("Failed to read the image file.");
      }
      reader.readAsDataURL(file);
    } else {
      if (file) { // if a file was provided but it's not an image
        handleRemoveImage();
        setError("Please upload a valid image file (PNG, JPG, etc.).");
      }
    }
  }, []);

  const handleRemoveImage = useCallback(() => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageBase64(null);
    setImageMimeType(null);
    setImagePreviewUrl(null);
  }, [imagePreviewUrl]);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!componentName || !imageBase64 || !imageMimeType) {
      setError("Please provide a component name and upload an image.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setDocumentation(null);

    try {
      // Buscar dados do Figma E do código
      const [figmaData, codeData] = await Promise.all([
        getPropsFromFigma(componentName),
        getPropsFromCodebase(componentName)
      ]);

      // Criar tabelas separadas em vez de merge
      const figmaPropsText = figmaData.props.map(p => {
        const options = p.variantOptions?.join(', ') || '-';
        const purpose = p.description || `Controls ${p.name} appearance/behavior`;
        return `| ${p.name} | ${p.type} | ${p.defaultValue || '-'} | ${purpose} |`;
      }).join('\n');

      const codePropsText = codeData.props.map(p => {
        const purpose = p.description || `${p.name} parameter for ${componentName}`;
        return `| ${p.name} | ${p.type} | ${p.defaultValue || '-'} | ${purpose} |`;
      }).join('\n');

      const propsInfo = `
COMPONENT DATA FOR "${componentName}":

DESIGN PROPS (from Figma):
| Prop | Type | Default | Purpose |
|------|------|---------|---------|
${figmaPropsText || 'No design props found in Figma.'}

CODE PROPS (from Engineering):
| Prop | Type | Default | Purpose |
|------|------|---------|---------|
${codePropsText || 'No code props found in codebase.'}

IMPORTANT: 
- Design Props come from Figma component variants and properties
- Code Props come from the actual implementation in the codebase
- For the Props section, create two subsections: "### Design Props" and "### Code Props"
- For the Purpose column, analyze each prop name and provide meaningful descriptions
- If no props are found in either source, acknowledge this in the documentation
`;
      
      const textPart = {
        text: `Generate documentation for the component: "${componentName}".

${propsInfo}

CRITICAL FORMATTING INSTRUCTIONS - FOLLOW EXACTLY:

1. ALL MAIN SECTIONS MUST BE NUMBERED: 
   ## 1. Description
   ## 2. Props
   ## 3. Anatomy
   ## 4. Usage
   ## 5. Best Practices
   ## 6. Content
   ## 7. Responsiveness
   ## 8. Spacings
   ## 9. Placement
   ## 10. Interaction

2. For the Props section, you MUST create exactly TWO subsections:
   ## 2. Props
   ### Design Props
   [Design props table here]
   ### Code Props  
   [Code props table here]

3. For sections 3-10, each topic MUST be a subsection (###):
   ## X. [Section Name]
   ### [Topic Name]
   * Bullet point explanation
   * Example: Specific example

MANDATORY: Always include the numbers (1., 2., 3., etc.) before each main section title.`,
      };
      
      const imagePart = {
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      };

      console.log('Sending prompt to Gemini:', textPart.text);

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [textPart, imagePart] },
        config: {
          systemInstruction: systemInstruction,
        },
      });

      // ✅ ADICIONAR DEBUG para ver o markdown gerado
      console.log('=== MARKDOWN GERADO PELA IA ===');
      console.log(response.text);
      console.log('=== FIM DO MARKDOWN ===');

      setDocumentation(response.text);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred while generating documentation.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-100 text-gray-800 isolate">
      <WireframeBackground />
      <main className="container mx-auto max-w-4xl px-4 py-8 md:py-16">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-medium tracking-tighter text-gray-900">
            Design System Documenter
          </h1>
          <p className="mt-4 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
            Instantly generate comprehensive documentation for your design system components using AI.
          </p>
        </header>

        <section className="bg-white/80 backdrop-blur-sm border border-gray-200/80 rounded-[32px] p-10">
            <ComponentInputForm
              componentName={componentName}
              setComponentName={setComponentName}
              imagePreviewUrl={imagePreviewUrl}
              handleFileSelect={handleFileSelect}
              handleRemoveImage={handleRemoveImage}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
        </section>
        
        <div className="mt-8">
            {isLoading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {documentation && !isLoading && (
              <>
                <DocumentationDisplay documentation={documentation} />
                <ShareActions documentation={documentation} componentName={componentName} />
              </>
            )}
        </div>
      </main>
    </div>
  );
}

export default App;
