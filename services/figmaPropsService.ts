const FIGMA_TOKEN = import.meta.env.VITE_FIGMA_TOKEN;
const FILE_KEY = import.meta.env.VITE_FIGMA_FILE_KEY;

export type FigmaProp = {
  name: string;
  type: string;
  defaultValue?: string;
  variantOptions?: string[];
};

export type FigmaAnatomy = {
  name: string;
  type: string;
  description?: string;
};

export async function getPropsFromFigma(componentName: string): Promise<{
  props: FigmaProp[];
  anatomy: FigmaAnatomy[];
  found: boolean;
}> {
  try {
    if (!FIGMA_TOKEN || !FILE_KEY) {
      console.error('Figma token or file key not found');
      return { props: [], anatomy: [], found: false };
    }

    console.log(`Buscando componente: "${componentName}"`);

    // Buscar component sets ao invés de components
    const componentsRes = await fetch(
      `https://api.figma.com/v1/files/${FILE_KEY}/component_sets`,
      { headers: { 'X-Figma-Token': FIGMA_TOKEN } }
    );

    if (!componentsRes.ok) {
      throw new Error(`Failed to fetch components: ${componentsRes.status}`);
    }

    const data = await componentsRes.json();
    console.log('Component sets encontrados:', Object.keys(data.meta?.component_sets || {}).length);
    
    const componentSets = data.meta?.component_sets || {};
    const availableComponents = Object.values(componentSets).map((c: any) => c.name);
    console.log('Componentes disponíveis:', availableComponents.slice(0, 10));

    // Busca mais flexível
    const found = Object.values(componentSets).find((c: any) => {
      const componentNameLower = c.name.toLowerCase();
      const searchNameLower = componentName.toLowerCase();
      
      return componentNameLower.includes(searchNameLower) || 
             searchNameLower.includes(componentNameLower) ||
             componentNameLower === searchNameLower;
    });

    if (!found) {
      console.log(`Componente "${componentName}" não encontrado`);
      console.log('Tente um destes nomes:', availableComponents.slice(0, 10));
      return { props: [], anatomy: [], found: false };
    }

    console.log(`Componente encontrado: "${found.name}" (ID: ${found.node_id})`);

    // Buscar detalhes do node
    const nodeRes = await fetch(
      `https://api.figma.com/v1/files/${FILE_KEY}/nodes?ids=${found.node_id}`,
      { headers: { 'X-Figma-Token': FIGMA_TOKEN } }
    );

    if (!nodeRes.ok) {
      throw new Error(`Failed to fetch node: ${nodeRes.status}`);
    }

    const nodeData = await nodeRes.json();
    const node = nodeData.nodes[found.node_id]?.document;

    console.log('Node data:', node ? 'encontrado' : 'não encontrado');

    // Extrair props (componentPropertyDefinitions é para component sets)
    const componentProps = node?.componentPropertyDefinitions || node?.componentProperties || {};
    console.log('Props encontradas:', Object.keys(componentProps));

    const props: FigmaProp[] = Object.entries(componentProps).map(([name, meta]: any) => ({
      name,
      type: meta.type || 'unknown',
      defaultValue: meta.defaultValue,
      variantOptions: meta.variantOptions,
    }));

    // Extrair anatomia - pegar primeiro componente do set para análise
    const anatomy: FigmaAnatomy[] = [];
    
    console.log('Debugando anatomia...');
    console.log('Node type:', node?.type);
    console.log('Node tem children?', !!node?.children);

    // Se for COMPONENT_SET, pegar o primeiro componente para análise da anatomia
    let analyzeNode = node;
    if (node?.type === 'COMPONENT_SET' && node?.children?.length > 0) {
      // Pegar o primeiro componente "Default" para análise
      const defaultComponent = node.children.find((child: any) => 
        child.name.includes('Default') && child.name.includes('State=Default')
      ) || node.children[0];
      
      console.log('Analisando componente individual:', defaultComponent?.name);
      
      if (defaultComponent) {
        // Buscar detalhes deste componente específico
        try {
          const componentRes = await fetch(
            `https://api.figma.com/v1/files/${FILE_KEY}/nodes?ids=${defaultComponent.id}`,
            { headers: { 'X-Figma-Token': FIGMA_TOKEN } }
          );
          
          if (componentRes.ok) {
            const componentData = await componentRes.json();
            analyzeNode = componentData.nodes[defaultComponent.id]?.document;
            console.log('Node do componente individual carregado:', !!analyzeNode);
          }
        } catch (error) {
          console.log('Erro ao buscar componente individual, usando componente do set');
          analyzeNode = defaultComponent;
        }
      }
    }

    function extractMainElements(node: any, depth: number = 0) {
      if (node?.children && depth < 3) { // Aumentar para 3 níveis
        node.children.forEach((child: any) => {
          console.log(`Analisando child (depth ${depth}):`, child.name, child.type);
          
          // Filtrar apenas elementos principais e relevantes
          if (child.name && child.type && shouldIncludeElement(child.name, child.type, depth)) {
            anatomy.push({
              name: child.name,
              type: child.type,
              description: `${child.type} element`
            });
            console.log('✅ Adicionado à anatomia:', child.name);
          }
          
          // Recursão para todos os containers, não apenas importantes
          if (child.children) {
            extractMainElements(child, depth + 1);
          }
        });
      }
    }

    // Função mais permissiva para elementos
    function shouldIncludeElement(name: string, type: string, depth: number): boolean {
      const nameLower = name.toLowerCase();
      
      // Excluir variantes específicas do Figma
      if (nameLower.includes('variant=') || nameLower.includes('state=')) {
        return false;
      }
      
      // Incluir elementos principais por tipo
      const importantTypes = ['FRAME', 'TEXT', 'INSTANCE', 'COMPONENT', 'RECTANGLE', 'ELLIPSE'];
      if (!importantTypes.includes(type)) {
        return false;
      }
      
      // Incluir elementos com nomes significativos
      const importantKeywords = [
        'icon', 'button', 'label', 'text', 'badge', 'tooltip', 'container', 
        'wrapper', 'background', 'border', 'focus', 'ring', 'content',
        'title', 'description', 'avatar', 'image', 'notification'
      ];
      
      const hasImportantKeyword = importantKeywords.some(keyword => 
        nameLower.includes(keyword)
      );
      
      // Incluir se tem palavra-chave importante OU se é um tipo visual relevante
      if (hasImportantKeyword) {
        return true;
      }
      
      // Incluir elementos visuais básicos em depth baixo
      if (depth <= 1 && ['RECTANGLE', 'ELLIPSE', 'TEXT'].includes(type)) {
        return true;
      }
      
      return false;
    }
    
    extractMainElements(analyzeNode);

    // Remover duplicatas da anatomia
    const uniqueAnatomy = anatomy.filter((item, index, self) => 
      index === self.findIndex(t => t.name === item.name)
    );

    console.log(`Props: ${props.length}, Anatomy: ${uniqueAnatomy.length}`);
    console.log('Anatomia filtrada:', uniqueAnatomy.map(a => a.name));

    return { props, anatomy: uniqueAnatomy, found: true };

  } catch (error) {
    console.error('Error fetching Figma data:', error);
    return { props: [], anatomy: [], found: false };
  }
}