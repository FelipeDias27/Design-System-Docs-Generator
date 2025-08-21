export interface CodeProp {
  name: string;
  type: string;
  options?: string[];
  defaultValue?: string;
  description?: string;
}

export async function getPropsFromCodebase(componentName: string): Promise<{
  props: CodeProp[];
  tokens: any[];
  found: boolean;
}> {
  try {
    console.log(`Buscando dados do código para: "${componentName}"`);
    
    // Mapeamento específico de componentes para arquivos
    const componentFileMap: Record<string, string[]> = {
      // Botões
      'button': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_button_palette.g.json'
      ],
      'iconbutton': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_button_palette.g.json',
        '/dev side jsons/lib_src_widgets_molecules_app_bar_app_bar.json'
      ],
      'floatingactionbutton': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_button_palette.g.json',
        '/dev side jsons/lib_src_widgets_templates_template_components_template_floating_action_button_floating_action_button_template_floating_action_button.json'
      ],
      'fab': [
        '/dev side jsons/lib_src_widgets_templates_template_components_template_floating_action_button_floating_action_button_template_floating_action_button.json'
      ],

      // Inputs
      'textfield': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_textfield_palette.g.json'
      ],
      'searchfield': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_textfield_palette.g.json',
        '/dev side jsons/lib_src_widgets_atoms_search_field_search_field.json'
      ],
      'checkbox': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_checkbox_palette.g.json'
      ],
      'radiobutton': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_radiobutton_palette.g.json'
      ],
      'radio': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_radiobutton_palette.g.json'
      ],
      'switch': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_switch_palette.g.json'
      ],
      'slider': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_slider_palette.g.json'
      ],

      // ✅ NOVOS MAPEAMENTOS BASEADOS NA SUA PASTA:
      
      // Counter - mapear para componentes similares
      'counter': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_chip_palette.g.json', // Chips podem ter counter
        '/dev side jsons/lib_src_cozy_tokens_component_theme_button_palette.g.json' // Botões também
      ],
      
      // Toast - já existe snackbar
      'toast': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_snackbar_palette.g.json'
      ],
      
      // Slider - já mapeado mas vamos garantir
      'range': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_slider_palette.g.json'
      ],
      'rangeslider': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_slider_palette.g.json'
      ],
      
      // Componentes que podem não ter palette específica mas têm widgets
      'stepper': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_button_palette.g.json',
        '/dev side jsons/lib_src_widgets_atoms_search_field_search_field.json'
      ],
      
      // Componentes de layout que podem usar outros palettes
      'panel': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_card_palette.g.json'
      ],
      'section': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_container_palette.g.json'
      ],

      // Layout & Containers
      'card': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_card_palette.g.json'
      ],
      'container': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_container_palette.g.json'
      ],
      'divider': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_divider_palette.g.json'
      ],
      'scaffold': [
        '/dev side jsons/lib_src_widgets_templates_template_components_template_scaffold_scaffold_template_scaffold.json'
      ],

      // Navigation
      'appbar': [
        '/dev side jsons/lib_src_widgets_molecules_app_bar_app_bar.json',
        '/dev side jsons/lib_src_widgets_templates_template_components_template_app_bar_app_bar_template_app_bar.json'
      ],
      'bottomnavigation': [
        '/dev side jsons/lib_src_widgets_molecules_bottom_navigation_bottom_navigation.json',
        '/dev side jsons/lib_src_widgets_templates_template_components_template_bottom_navigation_bottom_navigation_template_bottom_navigation.json'
      ],
      'bottomnavigationbar': [
        '/dev side jsons/lib_src_widgets_molecules_bottom_navigation_bottom_navigation.json',
        '/dev side jsons/lib_src_widgets_templates_template_components_template_bottom_navigation_bottom_navigation_template_bottom_navigation.json'
      ],
      'tabbar': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_tabbar_palette.g.json'
      ],
      'tabs': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_tabbar_palette.g.json'
      ],
      'drawer': [
        '/dev side jsons/lib_src_widgets_templates_template_components_template_drawer_drawer_template_drawer.json'
      ],
      'navigationdrawer': [
        '/dev side jsons/lib_src_widgets_templates_template_components_template_drawer_drawer_template_drawer.json'
      ],

      // Feedback & Dialogs
      'dialog': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_dialog_palette.g.json'
      ],
      'alertdialog': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_dialog_palette.g.json'
      ],
      'snackbar': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_snackbar_palette.g.json'
      ],
      // ✅ CORRIGINDO: Toast e AppToast para os arquivos corretos
      'toast': [
        '/dev side jsons/lib_src_widgets_atoms_toast_toast.json',
        '/dev side jsons/lib_src_widgets_atoms_app_toast_app_toast.json'
      ],
      'apptoast': [
        '/dev side jsons/lib_src_widgets_atoms_toast_toast.json',
        '/dev side jsons/lib_src_widgets_atoms_app_toast_app_toast.json'
      ],
      'tooltip': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_tooltip_palette.g.json'
      ],
      'progressindicator': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_progressindicator_palette.g.json'
      ],
      'progress': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_progressindicator_palette.g.json'
      ],
      'loading': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_progressindicator_palette.g.json'
      ],

      // Lists & Data Display
      'listtile': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_listtile_palette.g.json'
      ],
      'listview': [
        '/dev side jsons/lib_src_widgets_atoms_list_view_list_view.json'
      ],
      'list': [
        '/dev side jsons/lib_src_widgets_atoms_list_view_list_view.json',
        '/dev side jsons/lib_src_cozy_tokens_component_theme_listtile_palette.g.json'
      ],

      // Media & Content
      'image': [
        '/dev side jsons/lib_src_widgets_atoms_image_image.json'
      ],
      'avatar': [
        '/dev side jsons/lib_src_widgets_atoms_avatar_avatar.json'
      ],
      'icon': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_button_palette.g.json'
      ],

      // Typography
      'text': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_text_palette.g.json'
      ],
      'label': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_text_palette.g.json'
      ],
      'headline': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_text_palette.g.json'
      ],

      // Chips & Tags
      'chip': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_chip_palette.g.json'
      ],
      'tag': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_chip_palette.g.json'
      ],
      'badge': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_chip_palette.g.json'
      ],

      // Date & Time Pickers
      'datepicker': [
        '/dev side jsons/lib_src_widgets_templates_template_components_template_date_picker_date_picker_template_date_picker.json'
      ],
      'timepicker': [
        '/dev side jsons/lib_src_widgets_templates_template_components_template_date_picker_date_picker_template_date_picker.json'
      ],
      'calendar': [
        '/dev side jsons/lib_src_widgets_templates_template_components_template_date_picker_date_picker_template_date_picker.json'
      ],

      // Dropdowns & Selection
      'dropdown': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_textfield_palette.g.json'
      ],
      'select': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_textfield_palette.g.json'
      ],
      'popupmenu': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_dialog_palette.g.json'
      ],

      // Form Controls
      'form': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_textfield_palette.g.json',
        '/dev side jsons/lib_src_cozy_tokens_component_theme_button_palette.g.json'
      ],
      'formfield': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_textfield_palette.g.json'
      ],

      // Data Visualization
      'table': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_listtile_palette.g.json'
      ],
      'datatable': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_listtile_palette.g.json'
      ],

      // Special Components
      'bottomsheet': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_dialog_palette.g.json'
      ],
      'modalsheet': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_dialog_palette.g.json'
      ],
      'expansion': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_card_palette.g.json'
      ],
      'accordian': [
        '/dev side jsons/lib_src_cozy_tokens_component_theme_card_palette.g.json'
      ]
    };
    
    const componentLower = componentName.toLowerCase();
    const specificFiles = componentFileMap[componentLower];
    
    if (specificFiles) {
      for (const filePath of specificFiles) {
        const result = await tryFetchFile(filePath, componentName);
        if (result.found) {
          return result;
        }
      }
    }
    
    // Fallback para busca genérica (código atual)
    // Tentar diferentes variações do nome do componente
    const componentVariations = [
      componentName.toLowerCase(),
      componentName.replace(/([A-Z])/g, '_$1').toLowerCase().substring(1), // camelCase to snake_case
      componentName.replace(/([A-Z])/g, '-$1').toLowerCase().substring(1)  // camelCase to kebab-case
    ];
    
    const props: CodeProp[] = [];
    let foundTokens: any[] = [];
    
    // Buscar arquivos de tokens relacionados
    for (const variation of componentVariations) {
      try {
        // Tentar diferentes padrões de arquivo baseados na sua estrutura
        const possibleFiles = [
          `/dev side jsons/lib_src_cozy_tokens_component_theme_${variation}_palette.g.json`,
          `/dev side jsons/lib_src_cozy_tokens_component_theme_${variation.replace('_', '-')}_palette.g.json`,
          `/dev side jsons/lib_src_cozy_tokens_component_${variation}.g.json`,
          `/dev side jsons/lib_src_cozy_tokens_${variation}.g.json`,
          `/dev side jsons/lib_src_cozy_tokens_component_theme_${variation.replace('button', '_button')}_palette.g.json`,
          `/dev side jsons/lib_src_cozy_tokens_component_theme_icon-button_palette.g.json`, // Específico para IconButton
          `/dev side jsons/lib_src_cozy_tokens_component_theme_iconbutton_palette.g.json`
        ];
        
        for (const filePath of possibleFiles) {
          try {
            console.log(`Tentando buscar: ${filePath}`);
            const response = await fetch(filePath);
            
            if (response.ok) {
              const data = await response.json();
              console.log(`✅ Arquivo encontrado: ${filePath}`);
              foundTokens.push(data);
              
              // Extrair props dos tokens
              const extractedProps = extractPropsFromTokens(data, componentName);
              props.push(...extractedProps);
            }
          } catch (fileError) {
            console.log(`Arquivo não encontrado: ${filePath}`);
          }
        }
      } catch (error) {
        console.log(`Erro ao buscar variação ${variation}:`, error);
      }
    }
    
    console.log(`Props encontradas no código: ${props.length}`);
    console.log('Props do código:', props.map(p => p.name));
    
    return { 
      props: removeDuplicateProps(props), 
      tokens: foundTokens, 
      found: props.length > 0 
    };
    
  } catch (error) {
    console.error('Erro ao buscar dados do código:', error);
    return { props: [], tokens: [], found: false };
  }
}

async function tryFetchFile(filePath: string, componentName: string) {
  try {
    console.log(`Tentando buscar arquivo específico: ${filePath}`);
    const response = await fetch(filePath);
    
    if (response.ok) {
      const text = await response.text();
      if (!text.startsWith('<!DOCTYPE html>')) {
        const data = JSON.parse(text);
        console.log('✅ Arquivo específico encontrado:', filePath);
        console.log('Estrutura do arquivo:', Object.keys(data));
        console.log('Primeiro item:', data['0'] ? data['0'].kind : 'N/A');
        
        const extractedProps = extractPropsFromTokens(data, componentName);
        
        if (extractedProps.length > 0) {
          return { 
            props: extractedProps, 
            tokens: [data], 
            found: true 
          };
        }
      }
    }
  } catch (error) {
    console.log(`Arquivo específico não encontrado: ${filePath}`);
  }
  
  return { props: [], tokens: [], found: false };
}

function extractPropsFromTokens(tokenData: any, componentName: string): CodeProp[] {
  const props: CodeProp[] = [];
  
  try {
    console.log('=== DEBUG COMPLETO ===');
    console.log('tokenData type:', typeof tokenData);
    console.log('tokenData keys:', Object.keys(tokenData));
    
    // Corrigindo: Não é um array, é um objeto com keys numéricas!
    if (tokenData && typeof tokenData === 'object' && Object.keys(tokenData).includes('0')) {
      console.log('✅ Estrutura com keys numéricas detectada');
      
      Object.keys(tokenData).forEach(key => {
        const item = tokenData[key];
        console.log(`Analisando key ${key}:`, item ? typeof item : 'undefined');
        
        if (item && item.declarations) {
          console.log(`Declarations encontradas na key ${key}:`, item.declarations.length);
          
          item.declarations.forEach((declaration: any) => {
            console.log(`Declaration:`, declaration.kind, declaration.name);
            
            if (declaration.kind === 'class' && declaration.members) {
              console.log(`✅ Classe encontrada: ${declaration.name}`);
              
              // Verificar se é relacionada ao componente
              const className = declaration.name.toLowerCase();
              const componentLower = componentName.toLowerCase();
              
              // Lista expandida de palavras-chave para detectar componentes relacionados
              const componentKeywords = [
                // Botões
                'button', 'icon', 'floating', 'action', 'fab',
                // Inputs
                'text', 'field', 'search', 'checkbox', 'radio', 'switch', 'slider',
                // Layout
                'card', 'container', 'divider', 'scaffold',
                // Navegação
                'app', 'bar', 'bottom', 'navigation', 'tab', 'drawer',
                // Feedback - SEPARANDO snackbar de toast
                'dialog', 'snackbar', 'tooltip', 'progress', 'loading', 'toast', 'apptoast',
                // Listas
                'list', 'tile', 'view',
                // Mídia
                'image', 'avatar',
                // Texto
                'label', 'headline',
                // Chips & Counters
                'chip', 'tag', 'badge', 'counter', 'stepper', 'number',
                // Pickers
                'picker', 'date', 'time', 'calendar',
                // Seleção
                'dropdown', 'select', 'popup', 'menu',
                // Formulários
                'form',
                // Tabelas
                'table', 'data',
                // Especiais
                'sheet', 'modal', 'expansion', 'accordion', 'panel', 'section',
                // Genéricos que sempre devem ser considerados
                'cozy', 'palette', 'theme', 'component'
              ];
              
              const isRelated = componentKeywords.some(keyword => 
                className.includes(keyword) || 
                componentLower.includes(keyword) ||
                keyword.includes(componentLower.replace(/button|field|bar|app/g, '')) ||
                // Verificação específica para Toast vs AppToast
                (componentLower === 'toast' && className.includes('toast') && !className.includes('app')) ||
                (componentLower === 'apptoast' && className.includes('apptoast'))
              );
              
              if (isRelated) {
                console.log(`✅ Classe relacionada ao componente: ${declaration.name}`);
                
                // Extrair members (constructors, fields, etc)
                declaration.members.forEach((member: any) => {
                  console.log(`Member encontrado:`, member.name, member.kind);
                  
                  // Constructor com parâmetros
                  if (member.kind === 'constructor' && member.parameters) {
                    console.log(`Constructor parameters:`, member.parameters);
                    
                    // Parâmetros nomeados
                    if (member.parameters.named) {
                      member.parameters.named.forEach((param: any) => {
                        if (param.name && param.name !== 'key') {
                          console.log(`✅ Param encontrado: ${param.name}`);
                          props.push({
                            name: param.name,
                            type: param.type?.name || 'dynamic',
                            defaultValue: param.defaultValue,
                            description: `${param.name} parameter for ${componentName}`
                          });
                        }
                      });
                    }
                    
                    // Parâmetros requeridos
                    if (member.parameters.required) {
                      member.parameters.required.forEach((param: any) => {
                        if (param.name && param.name !== 'key') {
                          console.log(`✅ Required param encontrado: ${param.name}`);
                          props.push({
                            name: param.name,
                            type: param.type?.name || 'dynamic',
                            description: `${param.name} required parameter for ${componentName}`
                          });
                        }
                      });
                    }
                  }
                  
                  // Fields/properties
                  if (member.kind === 'field' && member.name && !member.name.startsWith('_')) {
                    console.log(`✅ Field encontrado: ${member.name}`);
                    props.push({
                      name: member.name,
                      type: member.type?.name || 'dynamic',
                      description: `${member.name} property for ${componentName}`
                    });
                  }
                });
              }
            }
            
            // Também verificar enums (para variants)
            if (declaration.kind === 'enum' && declaration.values) {
              console.log(`✅ Enum encontrado: ${declaration.name}`);
              const enumName = declaration.name.replace(/Palette|Variant/g, '').toLowerCase();
              const componentLower = componentName.toLowerCase();
              
              // Verificar se o enum é relacionado ao componente
              const enumKeywords = [
                'button', 'icon', 'text', 'field', 'card', 'dialog', 
                'chip', 'switch', 'slider', 'progress', 'list', 'tab'
              ];
              
              const enumRelated = enumKeywords.some(keyword =>
                enumName.includes(keyword) || 
                componentLower.includes(keyword)
              );
              
              if (enumRelated) {
                props.push({
                  name: enumName || 'variant',
                  type: 'enum',
                  options: declaration.values.map((v: any) => v.name),
                  description: `${declaration.name} variants for ${componentName}`
                });
              }
            }
          });
        }
      });
    }
    
    console.log(`Props extraídas final:`, props.length, props.map(p => p.name));
    
  } catch (error) {
    console.error('Erro ao extrair props dos tokens:', error);
  }
  
  return props;
}

function removeDuplicateProps(props: CodeProp[]): CodeProp[] {
  const seen = new Set();
  return props.filter(prop => {
    if (seen.has(prop.name)) {
      return false;
    }
    seen.add(prop.name);
    return true;
  });
}