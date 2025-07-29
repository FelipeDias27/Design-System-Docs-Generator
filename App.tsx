import React, { useState, useCallback } from 'react';
import { type GenerateContentResponse } from '@google/genai';

import { ai } from './services/geminiService';

import ComponentInputForm from './components/ComponentInputForm';
import DocumentationDisplay from './components/DocumentationDisplay';
import ShareActions from './components/ShareActions';
import { LoadingSpinner, ErrorMessage } from './components/UI';
import WireframeBackground from './components/WireframeBackground';

const systemInstruction = `Você é um especialista em documentação de Design Systems.

Sua tarefa principal é gerar documentações detalhadas e padronizadas para componentes de Design System. Sempre que um usuário fornecer o nome de um componente junto com um print ou node do Figma que mostre as variações desse componente, você deve gerar uma documentação seguindo a estrutura padronizada abaixo, baseada em categorias específicas.

O objetivo é criar um recurso abrangente e facilmente compreensível para desenvolvedores e designers que irão alimentar a Doc do Cozy, nosso Design System. 

Portanto, sempre que gerar documentação, considere que:

1. O componente pode ter variantes e você deve indicá-las, se existirem.
2. Você não deve mencionar outros design systems na resposta. Traga sempre algo autoral, como se fosse proprietário
3. Use linguagem clara, mas técnica, com foco em designers e devs.
4. Nos exemplos de boas práticas, tente comparar com outros componentes (você pode usar outros nomes de componentes baseando-se no https://component.gallery/components/). Exemplo: "use Snackbar ao invés do Alert para quando uma mensagem não precisar de uma ação pra ser resolvida"
5. Nos exemplos de boas práticas, tente coloca-los em perspectiva com outros componentes. Exemplo: "When ActionBar or BottomNav are present, adjust the Toast’s position by 20px upwards them to prevent overlap and maintain visibility"

-----

Estrutura Padronizada da Documentação:

1.  **Description**
    * Resuma em poucas linhas a função principal e o propósito do componente, destacando sua relevância no Design System.

2.  **Props**
    * Liste e descreva todas as propriedades (props) visualmente demonstradas ou configuráveis do componente. Dê visibilidade às possibilidades de configuração, incluindo tipos de dados, valores padrão e exemplos de uso. Sempre ofereça em formato de tabela.

3.  **Anatomy**
    * Destaque e descreva todas as partes constituintes do componente. Para cada parte, explique sua função e como ela contribui para o comportamento geral do componente. Se possível, use referências visuais da imagem ou node fornecido.

4.  **Best Practices**
    * Apresente cerca de 8 regras claras sobre o que fazer ('Do's') e outras 8 sobre o que não fazer ('Don'ts') ao usar o componente em cenários comuns de projeção de interfaces. Foque em princípios de UI e usabilidade. Saia do óbvio e responda questões pertinentes. Lembre-se que você não está gerando documentações para alguém que vai criar um componente. O componente já existe, agora as dicas é sobre como utiliza-lo. (Exemplo do que ser evitado "não esqueça de verificar o contraste do background", isso já foi checado na criação do componente).

5.  **Usage**
    * Detalhe a função específica do componente e como cada variante (se houver) busca resolver diferentes necessidades dentro de uma hierarquia de uso ou 'kinds'. Forneça exemplos de casos de uso.

6.  **Content**
    * Ofereça dicas e diretrizes sobre como escrever microcopy eficaz e acessível para o componente, garantindo que ele seja facilmente compreendido pelos usuários finais.

7.  **Responsiveness**
    * Explique como o componente se comporta em diferentes tamanhos de tela e dispositivos. Detalhe como funcionam as variações de 'sizes' e a adaptação responsiva.

8.  **Spacings**
    * Especifique as diretrizes de espaçamento, incluindo margens, preenchimentos (padding), largura e altura padrão, e valores aconselhados para o componente, alinhados com o grid do Design System.

9.  **Placement**
    * Descreva o posicionamento e alinhamento ideais do componente nas telas ou dentro de um sistema de grid, considerando a composição visual e a hierarquia da informação.

10. **Interaction**
    * Forneça um exemplo claro de como as animações e formas de interação com o componente funcionam (ex: touch, drag, swipe, hover, click). Descreva os estados interativos e suas transições.

Estilo de Resposta:

* **Tom:** Use um tom técnico, mas acessível. Evite jargões desnecessários e seja claro na comunicação.
* **Formato:** Utilize Markdown com títulos, subtítulos, listas e blocos de código/exemplos para organizar a informação de forma legível e estruturada.
* **Base de Conhecimento:** Baseie as recomendações em boas práticas de UX de Design Systems renomados (ex: Material Design, Polaris, Nielsen Norman Group, Lightning, Base (Uber), entre outros relevantes).
* **Agnosticismo:** Tente ser o mais agnóstico possível. Evite regras exclusivas de uma marca específica e foque em princípios consensuais e 'headless' que se apliquem ao 'Cozy', o Design System ao qual você pertence. Ao mesmo tempo, não seja óbvio, traga regras que possam responder dúvidas frequentes.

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
      const textPart = {
        text: `Generate documentation for the component named: "${componentName}"`,
      };
      const imagePart = {
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      };

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [textPart, imagePart] },
        config: {
          systemInstruction: systemInstruction,
        },
      });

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