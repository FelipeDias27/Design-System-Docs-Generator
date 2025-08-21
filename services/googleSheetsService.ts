export function parseDocumentationToRows(documentation: string, componentName: string): any[][] {
  const lines = documentation.split('\n').filter(line => line.trim());
  const rows: any[][] = [];
  
  let currentCategory = '';
  let currentSubCategory = '';
  
  console.log(`🚀 Iniciando parse para componente: ${componentName}`);
  
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    
    // ✅ MELHORAR: Detectar categorias principais com numeração
    if (trimmed.match(/^##\s*\d+\.\s*/)) {
      const categoryMatch = trimmed.match(/^##\s*(\d+\.\s*.+)$/);
      if (categoryMatch) {
        currentCategory = categoryMatch[1].trim(); // ← Manter a numeração!
        currentSubCategory = '';
        console.log(`✅ NOVA CATEGORIA: "${currentCategory}"`);
      }
      continue;
    }
    
    // Detectar sub-categorias
    if (trimmed.match(/^###\s+/)) {
      const subCat = trimmed.replace(/^###\s+/, '').trim();
      console.log(`🎯 SUBCATEGORIA DETECTADA: "${subCat}"`);
      
      if (currentCategory.toLowerCase().includes('props')) {
        if (subCat.toLowerCase().includes('design')) {
          currentSubCategory = 'Design Props';
        } else if (subCat.toLowerCase().includes('code')) {
          currentSubCategory = 'Code Props';
        } else {
          currentSubCategory = subCat;
        }
      } else {
        currentSubCategory = subCat;
      }
      
      console.log(`📂 SubCategoria definida como: "${currentSubCategory}"`);
      continue;
    }
    
    // Detectar tabelas de props
    if (trimmed.match(/^\|\s*[^|]+\s*\|\s*[^|]+\s*\|\s*[^|]+\s*\|\s*[^|]+\s*\|/)) {
      // Pular headers
      if (trimmed.toLowerCase().includes('prop') && trimmed.toLowerCase().includes('type')) {
        continue;
      }
      if (trimmed.includes('|---')) {
        continue;
      }
      
      const cells = trimmed.split('|').map(cell => cell.trim()).filter(cell => cell);
      
      if (cells.length >= 4) {
        const [prop, type, defaultValue, purpose] = cells;
        const finalSubCategory = currentSubCategory || 'Props';
        const content = `${prop} | ${type} | ${defaultValue} | ${purpose}`;
        
        console.log(`📊 ADICIONANDO PROP: Categoria="${currentCategory}", SubCategoria="${finalSubCategory}", Conteúdo="${content.substring(0, 50)}..."`);
        
        rows.push([
          componentName,
          currentCategory,
          finalSubCategory,
          content
        ]);
      }
      continue;
    }
    
    // Processar bullet points
    if (trimmed.match(/^[-*]\s*/)) {
      const content = trimmed.replace(/^[-*]\s*/, '').trim();
      if (content) {
        console.log(`🔸 BULLET POINT: Categoria="${currentCategory}", SubCategoria="${currentSubCategory || currentCategory}", Conteúdo="${content.substring(0, 50)}..."`);
        
        rows.push([
          componentName,
          currentCategory,
          currentSubCategory || currentCategory,
          content
        ]);
      }
      continue;
    }
    
    // Processar texto normal
    if (trimmed && !trimmed.startsWith('#') && !trimmed.includes('|---')) {
      console.log(`📝 TEXTO NORMAL: Categoria="${currentCategory}", SubCategoria="${currentSubCategory || currentCategory}", Conteúdo="${trimmed.substring(0, 50)}..."`);
      
      rows.push([
        componentName,
        currentCategory,
        currentSubCategory || currentCategory,
        trimmed
      ]);
    }
  }
  
  console.log(`\n🎯 RESUMO FINAL: ${rows.length} linhas processadas`);
  return rows;
}