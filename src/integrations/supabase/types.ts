export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      account_balances: {
        Row: {
          codigo_conta: string
          company_id: string
          creditos: number | null
          debitos: number | null
          id: string
          periodo: string
          saldo_final: number | null
          saldo_inicial: number | null
          sped_file_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          codigo_conta: string
          company_id: string
          creditos?: number | null
          debitos?: number | null
          id?: string
          periodo: string
          saldo_final?: number | null
          saldo_inicial?: number | null
          sped_file_id?: string | null
          tenant_id: string
        }
        Update: {
          codigo_conta?: string
          company_id?: string
          creditos?: number | null
          debitos?: number | null
          id?: string
          periodo?: string
          saldo_final?: number | null
          saldo_inicial?: number | null
          sped_file_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_balances_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_balances_sped_file_id_fkey"
            columns: ["sped_file_id"]
            isOneToOne: false
            referencedRelation: "sped_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_balances_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ajustes_gerenciais: {
        Row: {
          company_id: string
          competencia: string
          conta_credito: string
          conta_debito: string
          created_at: string
          criado_por: string | null
          descricao: string
          id: string
          justificativa: string | null
          movimenta_dfc: boolean
          tenant_id: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          company_id: string
          competencia: string
          conta_credito: string
          conta_debito: string
          created_at?: string
          criado_por?: string | null
          descricao: string
          id?: string
          justificativa?: string | null
          movimenta_dfc?: boolean
          tenant_id: string
          updated_at?: string
          valor: number
        }
        Update: {
          company_id?: string
          competencia?: string
          conta_credito?: string
          conta_debito?: string
          created_at?: string
          criado_por?: string | null
          descricao?: string
          id?: string
          justificativa?: string | null
          movimenta_dfc?: boolean
          tenant_id?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "ajustes_gerenciais_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_gerenciais_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_gerenciais_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      alocacao_gasto_empresa: {
        Row: {
          categoria: string
          company_id: string
          conta_codigo: string
          created_at: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          company_id: string
          conta_codigo: string
          created_at?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          categoria?: string
          company_id?: string
          conta_codigo?: string
          created_at?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alocacao_gasto_empresa_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alocacao_gasto_empresa_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      analise_configs: {
        Row: {
          created_at: string
          criado_por: string | null
          descricao: string | null
          formato: string
          formula: NonNullable<Json>
          grafico: string
          id: string
          nome: string
          ordem: number
          secao: string
          tenant_id: string
          updated_at: string
          visivel: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          formato?: string
          formula?: NonNullable<Json>
          grafico?: string
          id?: string
          nome: string
          ordem?: number
          secao?: string
          tenant_id: string
          updated_at?: string
          visivel?: boolean
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          formato?: string
          formula?: NonNullable<Json>
          grafico?: string
          id?: string
          nome?: string
          ordem?: number
          secao?: string
          tenant_id?: string
          updated_at?: string
          visivel?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "analise_configs_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analise_configs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      backup_alocacao_removida: {
        Row: {
          classificacao: string | null
          codigo: string | null
          company_id: string | null
          descricao: string | null
          id: string | null
          inverter_sinal: boolean | null
          linha_demonstracao: string | null
          ordem_linha: number | null
          tenant_id: string | null
          tipo_demonstracao: string | null
        }
        ComputedFields: never
        Insert: {
          classificacao?: string | null
          codigo?: string | null
          company_id?: string | null
          descricao?: string | null
          id?: string | null
          inverter_sinal?: boolean | null
          linha_demonstracao?: string | null
          ordem_linha?: number | null
          tenant_id?: string | null
          tipo_demonstracao?: string | null
        }
        Update: {
          classificacao?: string | null
          codigo?: string | null
          company_id?: string | null
          descricao?: string | null
          id?: string | null
          inverter_sinal?: boolean | null
          linha_demonstracao?: string | null
          ordem_linha?: number | null
          tenant_id?: string | null
          tipo_demonstracao?: string | null
        }
        Relationships: []
      }
      chart_of_accounts: {
        Row: {
          codigo_conta: string
          company_id: string
          id: string
          natureza: string | null
          nivel: number | null
          nome_conta: string | null
          parent_codigo: string | null
          sped_file_id: string | null
          tenant_id: string
          tipo_conta: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_conta: string
          company_id: string
          id?: string
          natureza?: string | null
          nivel?: number | null
          nome_conta?: string | null
          parent_codigo?: string | null
          sped_file_id?: string | null
          tenant_id: string
          tipo_conta?: string | null
        }
        Update: {
          codigo_conta?: string
          company_id?: string
          id?: string
          natureza?: string | null
          nivel?: number | null
          nome_conta?: string | null
          parent_codigo?: string | null
          sped_file_id?: string | null
          tenant_id?: string
          tipo_conta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chart_of_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_of_accounts_sped_file_id_fkey"
            columns: ["sped_file_id"]
            isOneToOne: false
            referencedRelation: "sped_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_of_accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          ativo: boolean
          bairro: string | null
          cep: string | null
          cnpj: string | null
          complemento: string | null
          created_at: string
          email: string | null
          fonte_dados: string
          foto_url: string | null
          grupo_id: string | null
          id: string
          logo_url: string | null
          logradouro: string | null
          municipio: string | null
          name: string
          numero: string | null
          perfil_ia: string | null
          plano_tipo: string
          porte: string | null
          razao_social: string | null
          regime_tributario: string | null
          responsavel: string | null
          segmento_id: string | null
          sistema_id: string | null
          site: string | null
          telefone: string | null
          tenant_id: string
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          bairro?: string | null
          cep?: string | null
          cnpj?: string | null
          complemento?: string | null
          created_at?: string
          email?: string | null
          fonte_dados?: string
          foto_url?: string | null
          grupo_id?: string | null
          id?: string
          logo_url?: string | null
          logradouro?: string | null
          municipio?: string | null
          name: string
          numero?: string | null
          perfil_ia?: string | null
          plano_tipo?: string
          porte?: string | null
          razao_social?: string | null
          regime_tributario?: string | null
          responsavel?: string | null
          segmento_id?: string | null
          sistema_id?: string | null
          site?: string | null
          telefone?: string | null
          tenant_id: string
          uf?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          bairro?: string | null
          cep?: string | null
          cnpj?: string | null
          complemento?: string | null
          created_at?: string
          email?: string | null
          fonte_dados?: string
          foto_url?: string | null
          grupo_id?: string | null
          id?: string
          logo_url?: string | null
          logradouro?: string | null
          municipio?: string | null
          name?: string
          numero?: string | null
          perfil_ia?: string | null
          plano_tipo?: string
          porte?: string | null
          razao_social?: string | null
          regime_tributario?: string | null
          responsavel?: string | null
          segmento_id?: string | null
          sistema_id?: string | null
          site?: string | null
          telefone?: string | null
          tenant_id?: string
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "companies_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos_economicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "segmentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_sistema_id_fkey"
            columns: ["sistema_id"]
            isOneToOne: false
            referencedRelation: "sistemas_contabeis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      contas_gerenciais: {
        Row: {
          classificacao: string
          codigo: string
          company_id: string
          created_at: string
          descricao: string
          id: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classificacao: string
          codigo: string
          company_id: string
          created_at?: string
          descricao: string
          id?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          classificacao?: string
          codigo?: string
          company_id?: string
          created_at?: string
          descricao?: string
          id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contas_gerenciais_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_gerenciais_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_config: {
        Row: {
          bloco: string
          company_id: string | null
          config: NonNullable<Json>
          created_at: string
          id: string
          ordem: number
          tenant_id: string
          updated_at: string
          visivel: boolean
        }
        ComputedFields: never
        Insert: {
          bloco: string
          company_id?: string | null
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          ordem?: number
          tenant_id: string
          updated_at?: string
          visivel?: boolean
        }
        Update: {
          bloco?: string
          company_id?: string | null
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          ordem?: number
          tenant_id?: string
          updated_at?: string
          visivel?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_config_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dashboard_config_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      db_metricas: {
        Row: {
          coletado_em: string
          conexoes: number
          conexoes_ativas: number
          id: number
          max_conexoes: number
          tamanho_bytes: number
        }
        ComputedFields: never
        Insert: {
          coletado_em?: string
          conexoes: number
          conexoes_ativas: number
          id?: never
          max_conexoes: number
          tamanho_bytes: number
        }
        Update: {
          coletado_em?: string
          conexoes?: number
          conexoes_ativas?: number
          id?: never
          max_conexoes?: number
          tamanho_bytes?: number
        }
        Relationships: []
      }
      depara_contas: {
        Row: {
          company_id: string
          conta_codigo: string
          conta_padrao_codigo: string | null
          created_at: string
          id: string
          ignorada: boolean
          observacao: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          conta_codigo: string
          conta_padrao_codigo?: string | null
          created_at?: string
          id?: string
          ignorada?: boolean
          observacao?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          conta_codigo?: string
          conta_padrao_codigo?: string | null
          created_at?: string
          id?: string
          ignorada?: boolean
          observacao?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "depara_contas_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "depara_contas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      depara_regras: {
        Row: {
          classificacao_prefixo: string | null
          company_id: string
          conta_padrao_codigo: string
          created_at: string
          id: string
          observacao: string | null
          tenant_id: string
          tipo_conta: string | null
        }
        ComputedFields: never
        Insert: {
          classificacao_prefixo?: string | null
          company_id: string
          conta_padrao_codigo: string
          created_at?: string
          id?: string
          observacao?: string | null
          tenant_id: string
          tipo_conta?: string | null
        }
        Update: {
          classificacao_prefixo?: string | null
          company_id?: string
          conta_padrao_codigo?: string
          created_at?: string
          id?: string
          observacao?: string | null
          tenant_id?: string
          tipo_conta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "depara_regras_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "depara_regras_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      dfc_catalogo: {
        Row: {
          bloco: string
          codigo: string
          descricao: string
          ordem: number
        }
        ComputedFields: never
        Insert: {
          bloco: string
          codigo: string
          descricao: string
          ordem: number
        }
        Update: {
          bloco?: string
          codigo?: string
          descricao?: string
          ordem?: number
        }
        Relationships: []
      }
      dfc_config: {
        Row: {
          company_id: string
          conta_caixa: NonNullable<Json>
          created_at: string
          id: string
          metodo_padrao: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          conta_caixa?: NonNullable<Json>
          created_at?: string
          id?: string
          metodo_padrao?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          conta_caixa?: NonNullable<Json>
          created_at?: string
          id?: string
          metodo_padrao?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dfc_config_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dfc_config_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      dfc_linha_contas: {
        Row: {
          company_id: string
          contas: NonNullable<Json>
          created_at: string
          id: string
          linha: string
          metodo: string
          operacao: string
          ordem: number
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          contas?: NonNullable<Json>
          created_at?: string
          id?: string
          linha: string
          metodo: string
          operacao?: string
          ordem?: number
          tenant_id: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          contas?: NonNullable<Json>
          created_at?: string
          id?: string
          linha?: string
          metodo?: string
          operacao?: string
          ordem?: number
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dfc_linha_contas_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dfc_linha_contas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      dfc_padrao: {
        Row: {
          classificacao: string
          codigo_dfc: string
          descricao_referencia: string | null
        }
        ComputedFields: never
        Insert: {
          classificacao: string
          codigo_dfc: string
          descricao_referencia?: string | null
        }
        Update: {
          classificacao?: string
          codigo_dfc?: string
          descricao_referencia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dfc_padrao_codigo_dfc_fkey"
            columns: ["codigo_dfc"]
            isOneToOne: false
            referencedRelation: "dfc_catalogo"
            referencedColumns: ["codigo"]
          },
        ]
      }
      dfc_vinculo: {
        Row: {
          atualizado_em: string
          classificacao: string
          codigo_dfc: string
          company_id: string | null
          id: string
          origem: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          classificacao: string
          codigo_dfc: string
          company_id?: string | null
          id?: string
          origem?: string
          tenant_id: string
        }
        Update: {
          atualizado_em?: string
          classificacao?: string
          codigo_dfc?: string
          company_id?: string | null
          id?: string
          origem?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dfc_vinculo_codigo_dfc_fkey"
            columns: ["codigo_dfc"]
            isOneToOne: false
            referencedRelation: "dfc_catalogo"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "dfc_vinculo_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dfc_vinculo_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_uploads: {
        Row: {
          agregado: boolean
          company_id: string
          competencia_fim: string | null
          competencia_inicio: string | null
          competencias_agregadas: string[]
          contas_desconhecidas: number
          created_at: string
          erro_detalhe: string | null
          filename: string
          id: string
          partidas_fechadas: boolean | null
          status: string
          tenant_id: string
          total_creditos: number
          total_debitos: number
          total_lancamentos: number
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          agregado?: boolean
          company_id: string
          competencia_fim?: string | null
          competencia_inicio?: string | null
          competencias_agregadas?: string[]
          contas_desconhecidas?: number
          created_at?: string
          erro_detalhe?: string | null
          filename: string
          id?: string
          partidas_fechadas?: boolean | null
          status?: string
          tenant_id: string
          total_creditos?: number
          total_debitos?: number
          total_lancamentos?: number
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          agregado?: boolean
          company_id?: string
          competencia_fim?: string | null
          competencia_inicio?: string | null
          competencias_agregadas?: string[]
          contas_desconhecidas?: number
          created_at?: string
          erro_detalhe?: string | null
          filename?: string
          id?: string
          partidas_fechadas?: boolean | null
          status?: string
          tenant_id?: string
          total_creditos?: number
          total_debitos?: number
          total_lancamentos?: number
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diario_uploads_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_uploads_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_uploads_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dre_linhas_config: {
        Row: {
          ebit_classificacoes: string[]
          ebit_expressao: NonNullable<Json>
          ebit_modo: string
          ebitda_classificacoes: string[]
          ebitda_expressao: NonNullable<Json>
          ebitda_modo: string
          ebitda_sobre_ebit: boolean
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ebit_classificacoes?: string[]
          ebit_expressao?: NonNullable<Json>
          ebit_modo?: string
          ebitda_classificacoes?: string[]
          ebitda_expressao?: NonNullable<Json>
          ebitda_modo?: string
          ebitda_sobre_ebit?: boolean
          tenant_id: string
          updated_at?: string
        }
        Update: {
          ebit_classificacoes?: string[]
          ebit_expressao?: NonNullable<Json>
          ebit_modo?: string
          ebitda_classificacoes?: string[]
          ebitda_expressao?: NonNullable<Json>
          ebitda_modo?: string
          ebitda_sobre_ebit?: boolean
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dre_linhas_config_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ecd_conta: {
        Row: {
          caminho_codigos: string | null
          caminho_nomes: string | null
          classificacao: string | null
          classificacao_origem: string | null
          cod_aglutinacao: string | null
          cod_referencial: string | null
          cod_superior: string | null
          codigo: string
          descricao: string | null
          importacao_id: string
          natureza: string | null
          nivel: number | null
          profundidade: number | null
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          caminho_codigos?: string | null
          caminho_nomes?: string | null
          classificacao?: string | null
          classificacao_origem?: string | null
          cod_aglutinacao?: string | null
          cod_referencial?: string | null
          cod_superior?: string | null
          codigo: string
          descricao?: string | null
          importacao_id: string
          natureza?: string | null
          nivel?: number | null
          profundidade?: number | null
          tipo?: string | null
        }
        Update: {
          caminho_codigos?: string | null
          caminho_nomes?: string | null
          classificacao?: string | null
          classificacao_origem?: string | null
          cod_aglutinacao?: string | null
          cod_referencial?: string | null
          cod_superior?: string | null
          codigo?: string
          descricao?: string | null
          importacao_id?: string
          natureza?: string | null
          nivel?: number | null
          profundidade?: number | null
          tipo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ecd_conta_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "ecd_importacao"
            referencedColumns: ["id"]
          },
        ]
      }
      ecd_importacao: {
        Row: {
          aplicado_em: string | null
          arquivo_nome: string
          cnpj: string | null
          company_id: string
          criado_em: string
          id: string
          periodo_fim: string | null
          periodo_inicio: string | null
          razao_social: string | null
          resumo: NonNullable<Json>
          status: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          aplicado_em?: string | null
          arquivo_nome: string
          cnpj?: string | null
          company_id: string
          criado_em?: string
          id?: string
          periodo_fim?: string | null
          periodo_inicio?: string | null
          razao_social?: string | null
          resumo?: NonNullable<Json>
          status?: string
          tenant_id: string
        }
        Update: {
          aplicado_em?: string | null
          arquivo_nome?: string
          cnpj?: string | null
          company_id?: string
          criado_em?: string
          id?: string
          periodo_fim?: string | null
          periodo_inicio?: string | null
          razao_social?: string | null
          resumo?: NonNullable<Json>
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecd_importacao_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ecd_importacao_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ecd_lancamento: {
        Row: {
          codigo: string
          competencia: string
          credito: number
          data: string
          debito: number
          encerramento: boolean
          historico: string | null
          importacao_id: string
          numero: string | null
          seq: number
        }
        ComputedFields: never
        Insert: {
          codigo: string
          competencia: string
          credito?: number
          data: string
          debito?: number
          encerramento?: boolean
          historico?: string | null
          importacao_id: string
          numero?: string | null
          seq?: number
        }
        Update: {
          codigo?: string
          competencia?: string
          credito?: number
          data?: string
          debito?: number
          encerramento?: boolean
          historico?: string | null
          importacao_id?: string
          numero?: string | null
          seq?: number
        }
        Relationships: [
          {
            foreignKeyName: "ecd_lancamento_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "ecd_importacao"
            referencedColumns: ["id"]
          },
        ]
      }
      ecd_saldo: {
        Row: {
          codigo: string
          competencia: string
          creditos: number
          debitos: number
          importacao_id: string
          saldo_final: number
          saldo_inicial: number
        }
        ComputedFields: never
        Insert: {
          codigo: string
          competencia: string
          creditos?: number
          debitos?: number
          importacao_id: string
          saldo_final?: number
          saldo_inicial?: number
        }
        Update: {
          codigo?: string
          competencia?: string
          creditos?: number
          debitos?: number
          importacao_id?: string
          saldo_final?: number
          saldo_inicial?: number
        }
        Relationships: [
          {
            foreignKeyName: "ecd_saldo_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "ecd_importacao"
            referencedColumns: ["id"]
          },
        ]
      }
      estrutura_padrao: {
        Row: {
          classificacao: string
          demonstracao: string | null
          ordem: number
          papel: string
          rotulo: string | null
          tipo_linha: string
        }
        ComputedFields: never
        Insert: {
          classificacao: string
          demonstracao?: string | null
          ordem?: number
          papel: string
          rotulo?: string | null
          tipo_linha: string
        }
        Update: {
          classificacao?: string
          demonstracao?: string | null
          ordem?: number
          papel?: string
          rotulo?: string | null
          tipo_linha?: string
        }
        Relationships: []
      }
      financial_statements: {
        Row: {
          codigo_conta: string | null
          company_id: string
          descricao: string | null
          id: string
          is_subtotal: boolean | null
          linha_ordem: number | null
          nivel: number | null
          periodo: string
          sped_file_id: string | null
          tenant_id: string
          tipo_demonstracao: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          codigo_conta?: string | null
          company_id: string
          descricao?: string | null
          id?: string
          is_subtotal?: boolean | null
          linha_ordem?: number | null
          nivel?: number | null
          periodo: string
          sped_file_id?: string | null
          tenant_id: string
          tipo_demonstracao: string
          valor?: number | null
        }
        Update: {
          codigo_conta?: string | null
          company_id?: string
          descricao?: string | null
          id?: string
          is_subtotal?: boolean | null
          linha_ordem?: number | null
          nivel?: number | null
          periodo?: string
          sped_file_id?: string | null
          tenant_id?: string
          tipo_demonstracao?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_statements_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_statements_sped_file_id_fkey"
            columns: ["sped_file_id"]
            isOneToOne: false
            referencedRelation: "sped_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_statements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_invoice_items: {
        Row: {
          cfop: string | null
          codigo_produto: string | null
          created_at: string
          descricao: string | null
          id: string
          invoice_id: string
          ncm: string | null
          num_item: number | null
          quantidade: number | null
          unidade: string | null
          valor_desconto: number | null
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          cfop?: string | null
          codigo_produto?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          invoice_id: string
          ncm?: string | null
          num_item?: number | null
          quantidade?: number | null
          unidade?: string | null
          valor_desconto?: number | null
          valor_total?: number | null
        }
        Update: {
          cfop?: string | null
          codigo_produto?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          invoice_id?: string
          ncm?: string | null
          num_item?: number | null
          quantidade?: number | null
          unidade?: string | null
          valor_desconto?: number | null
          valor_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "fiscal_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_invoices: {
        Row: {
          cancelada: boolean
          chave_nfe: string | null
          company_id: string
          created_at: string
          data_emissao: string | null
          data_entrada_saida: string | null
          id: string
          modelo: string | null
          numero: string | null
          participant_id: string | null
          serie: string | null
          sped_file_id: string | null
          tipo: string
          valor_cofins: number | null
          valor_desconto: number | null
          valor_frete: number | null
          valor_icms: number | null
          valor_icms_st: number | null
          valor_ipi: number | null
          valor_pis: number | null
          valor_produtos: number | null
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          cancelada?: boolean
          chave_nfe?: string | null
          company_id: string
          created_at?: string
          data_emissao?: string | null
          data_entrada_saida?: string | null
          id?: string
          modelo?: string | null
          numero?: string | null
          participant_id?: string | null
          serie?: string | null
          sped_file_id?: string | null
          tipo: string
          valor_cofins?: number | null
          valor_desconto?: number | null
          valor_frete?: number | null
          valor_icms?: number | null
          valor_icms_st?: number | null
          valor_ipi?: number | null
          valor_pis?: number | null
          valor_produtos?: number | null
          valor_total?: number | null
        }
        Update: {
          cancelada?: boolean
          chave_nfe?: string | null
          company_id?: string
          created_at?: string
          data_emissao?: string | null
          data_entrada_saida?: string | null
          id?: string
          modelo?: string | null
          numero?: string | null
          participant_id?: string | null
          serie?: string | null
          sped_file_id?: string | null
          tipo?: string
          valor_cofins?: number | null
          valor_desconto?: number | null
          valor_frete?: number | null
          valor_icms?: number | null
          valor_icms_st?: number | null
          valor_ipi?: number | null
          valor_pis?: number | null
          valor_produtos?: number | null
          valor_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_invoices_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "fiscal_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_invoices_sped_file_id_fkey"
            columns: ["sped_file_id"]
            isOneToOne: false
            referencedRelation: "sped_files"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_participants: {
        Row: {
          cnpj_cpf: string
          company_id: string
          created_at: string
          id: string
          ie: string | null
          municipio: string | null
          nome: string | null
          tipo: string | null
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cnpj_cpf: string
          company_id: string
          created_at?: string
          id?: string
          ie?: string | null
          municipio?: string | null
          nome?: string | null
          tipo?: string | null
          uf?: string | null
          updated_at?: string
        }
        Update: {
          cnpj_cpf?: string
          company_id?: string
          created_at?: string
          id?: string
          ie?: string | null
          municipio?: string | null
          nome?: string | null
          tipo?: string | null
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_participants_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      funcoes_acesso: {
        Row: {
          id: string
          nome: string
          parent_id: string | null
          permissoes: NonNullable<Json>
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          nome: string
          parent_id?: string | null
          permissoes?: NonNullable<Json>
          tenant_id: string
        }
        Update: {
          id?: string
          nome?: string
          parent_id?: string | null
          permissoes?: NonNullable<Json>
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "funcoes_acesso_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcoes_acesso_tenant_id_parent_id_fkey"
            columns: ["tenant_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "funcoes_acesso"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      grupos_economicos: {
        Row: {
          created_at: string
          id: string
          nome: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "grupos_economicos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      indicador_alocacao: {
        Row: {
          company_id: string
          indicador_id: string
          ordem: number | null
          tenant_id: string
          updated_at: string
          visibilidade: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          indicador_id: string
          ordem?: number | null
          tenant_id: string
          updated_at?: string
          visibilidade?: string
        }
        Update: {
          company_id?: string
          indicador_id?: string
          ordem?: number | null
          tenant_id?: string
          updated_at?: string
          visibilidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicador_alocacao_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicador_alocacao_indicador_id_fkey"
            columns: ["indicador_id"]
            isOneToOne: false
            referencedRelation: "indicadores_empresa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicador_alocacao_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      indicador_config_empresa: {
        Row: {
          company_id: string
          contas_por_termo: NonNullable<Json>
          created_at: string
          id: string
          indicador_key: string
          ordem: number
          tenant_id: string
          updated_at: string
          visibilidade: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          contas_por_termo?: NonNullable<Json>
          created_at?: string
          id?: string
          indicador_key: string
          ordem?: number
          tenant_id: string
          updated_at?: string
          visibilidade?: string
        }
        Update: {
          company_id?: string
          contas_por_termo?: NonNullable<Json>
          created_at?: string
          id?: string
          indicador_key?: string
          ordem?: number
          tenant_id?: string
          updated_at?: string
          visibilidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicador_config_empresa_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicador_config_empresa_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      indicadores_empresa: {
        Row: {
          categoria: string
          company_id: string | null
          created_at: string
          descricao: string | null
          exibir_demonstracao: boolean
          faixas: Json | null
          formula: NonNullable<Json>
          id: string
          is_padrao: boolean
          linha_calculada_key: string | null
          modo_analise: string
          nome: string
          ordem: number
          revisar_contas: boolean
          tenant_id: string
          updated_at: string
          visibilidade: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          company_id?: string | null
          created_at?: string
          descricao?: string | null
          exibir_demonstracao?: boolean
          faixas?: Json | null
          formula?: NonNullable<Json>
          id?: string
          is_padrao?: boolean
          linha_calculada_key?: string | null
          modo_analise?: string
          nome: string
          ordem?: number
          revisar_contas?: boolean
          tenant_id: string
          updated_at?: string
          visibilidade?: string
        }
        Update: {
          categoria?: string
          company_id?: string | null
          created_at?: string
          descricao?: string | null
          exibir_demonstracao?: boolean
          faixas?: Json | null
          formula?: NonNullable<Json>
          id?: string
          is_padrao?: boolean
          linha_calculada_key?: string | null
          modo_analise?: string
          nome?: string
          ordem?: number
          revisar_contas?: boolean
          tenant_id?: string
          updated_at?: string
          visibilidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicadores_empresa_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicadores_empresa_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      indicator_configs: {
        Row: {
          categoria: string | null
          company_id: string | null
          exibir_dashboard: boolean | null
          formato: string | null
          formula: string | null
          id: string
          meta_valor: number | null
          nome: string
          ordem: number | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          company_id?: string | null
          exibir_dashboard?: boolean | null
          formato?: string | null
          formula?: string | null
          id?: string
          meta_valor?: number | null
          nome: string
          ordem?: number | null
          tenant_id: string
        }
        Update: {
          categoria?: string | null
          company_id?: string | null
          exibir_dashboard?: boolean | null
          formato?: string | null
          formula?: string | null
          id?: string
          meta_valor?: number | null
          nome?: string
          ordem?: number | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicator_configs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicator_configs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      lancamentos_diario: {
        Row: {
          company_id: string
          competencia: string
          conta_codigo: string
          conta_nome: string | null
          created_at: string
          credito: number
          data: string
          debito: number
          grupo_lancamento: string | null
          historico: string | null
          id: string
          lote: string | null
          numero_lancamento: string | null
          subconta_codigo: string | null
          tenant_id: string
          upload_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          competencia: string
          conta_codigo: string
          conta_nome?: string | null
          created_at?: string
          credito?: number
          data: string
          debito?: number
          grupo_lancamento?: string | null
          historico?: string | null
          id?: string
          lote?: string | null
          numero_lancamento?: string | null
          subconta_codigo?: string | null
          tenant_id: string
          upload_id: string
        }
        Update: {
          company_id?: string
          competencia?: string
          conta_codigo?: string
          conta_nome?: string | null
          created_at?: string
          credito?: number
          data?: string
          debito?: number
          grupo_lancamento?: string | null
          historico?: string | null
          id?: string
          lote?: string | null
          numero_lancamento?: string | null
          subconta_codigo?: string | null
          tenant_id?: string
          upload_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_diario_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_diario_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_diario_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "diario_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      logs_auditoria: {
        Row: {
          acao: string
          created_at: string
          detalhes: NonNullable<Json>
          entidade: string | null
          entidade_id: string | null
          entidade_nome: string | null
          id: string
          ip: string | null
          tenant_id: string
          user_id: string | null
          user_nome: string | null
          user_tipo: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          detalhes?: NonNullable<Json>
          entidade?: string | null
          entidade_id?: string | null
          entidade_nome?: string | null
          id?: string
          ip?: string | null
          tenant_id: string
          user_id?: string | null
          user_nome?: string | null
          user_tipo?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          detalhes?: NonNullable<Json>
          entidade?: string | null
          entidade_id?: string | null
          entidade_nome?: string | null
          id?: string
          ip?: string | null
          tenant_id?: string
          user_id?: string | null
          user_nome?: string | null
          user_tipo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "logs_auditoria_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "logs_auditoria_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mascara_classificacao: {
        Row: {
          company_id: string | null
          created_at: string
          grupos: NonNullable<Json>
          id: string
          larguras: number[] | null
          niveis: NonNullable<Json>
          separador: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          grupos?: NonNullable<Json>
          id?: string
          larguras?: number[] | null
          niveis?: NonNullable<Json>
          separador?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          grupos?: NonNullable<Json>
          id?: string
          larguras?: number[] | null
          niveis?: NonNullable<Json>
          separador?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mascara_classificacao_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mascara_classificacao_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_sessoes: {
        Row: {
          id: string
          ip: string | null
          session_id: string
          user_id: string
          verificado_em: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ip?: string | null
          session_id: string
          user_id: string
          verificado_em?: string
        }
        Update: {
          id?: string
          ip?: string | null
          session_id?: string
          user_id?: string
          verificado_em?: string
        }
        Relationships: []
      }
      orcamento_cenario_valores: {
        Row: {
          cenario_id: string
          company_id: string
          competencia: string
          created_at: string
          id: string
          item_id: string
          tenant_id: string
          updated_at: string
          valor_orcado: number
        }
        ComputedFields: never
        Insert: {
          cenario_id: string
          company_id: string
          competencia: string
          created_at?: string
          id?: string
          item_id: string
          tenant_id: string
          updated_at?: string
          valor_orcado?: number
        }
        Update: {
          cenario_id?: string
          company_id?: string
          competencia?: string
          created_at?: string
          id?: string
          item_id?: string
          tenant_id?: string
          updated_at?: string
          valor_orcado?: number
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_cenario_valores_cenario_id_fkey"
            columns: ["cenario_id"]
            isOneToOne: false
            referencedRelation: "orcamento_cenarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cenario_valores_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cenario_valores_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "orcamento_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cenario_valores_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_cenarios: {
        Row: {
          cenario_origem_id: string | null
          company_id: string
          created_at: string
          criado_por: string | null
          descricao: string | null
          id: string
          nome: string
          orcamento_id: string
          origem: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cenario_origem_id?: string | null
          company_id: string
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nome: string
          orcamento_id: string
          origem?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          cenario_origem_id?: string | null
          company_id?: string
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          orcamento_id?: string
          origem?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_cenarios_cenario_origem_id_fkey"
            columns: ["cenario_origem_id"]
            isOneToOne: false
            referencedRelation: "orcamento_cenarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cenarios_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cenarios_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cenarios_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cenarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_itens: {
        Row: {
          company_id: string
          contas: NonNullable<Json>
          created_at: string
          id: string
          orcamento_id: string
          ordem: number | null
          rotulo: string
          tenant_id: string
          tipo_conta: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          contas?: NonNullable<Json>
          created_at?: string
          id?: string
          orcamento_id: string
          ordem?: number | null
          rotulo: string
          tenant_id: string
          tipo_conta?: string | null
        }
        Update: {
          company_id?: string
          contas?: NonNullable<Json>
          created_at?: string
          id?: string
          orcamento_id?: string
          ordem?: number | null
          rotulo?: string
          tenant_id?: string
          tipo_conta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_itens_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_itens_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_itens_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_valores: {
        Row: {
          company_id: string
          competencia: string
          created_at: string
          id: string
          item_id: string
          orcamento_id: string
          tenant_id: string
          updated_at: string
          valor_orcado: number
        }
        ComputedFields: never
        Insert: {
          company_id: string
          competencia: string
          created_at?: string
          id?: string
          item_id: string
          orcamento_id: string
          tenant_id: string
          updated_at?: string
          valor_orcado?: number
        }
        Update: {
          company_id?: string
          competencia?: string
          created_at?: string
          id?: string
          item_id?: string
          orcamento_id?: string
          tenant_id?: string
          updated_at?: string
          valor_orcado?: number
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_valores_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_valores_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "orcamento_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_valores_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_valores_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamentos: {
        Row: {
          ano: number
          company_id: string
          created_at: string
          criado_por: string | null
          id: string
          nome: string
          periodo_base_fim: string | null
          periodo_base_inicio: string | null
          realizado_visao: string
          status: string
          tenant_id: string
          tipo_base: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano: number
          company_id: string
          created_at?: string
          criado_por?: string | null
          id?: string
          nome: string
          periodo_base_fim?: string | null
          periodo_base_inicio?: string | null
          realizado_visao?: string
          status?: string
          tenant_id: string
          tipo_base?: string
          updated_at?: string
        }
        Update: {
          ano?: number
          company_id?: string
          created_at?: string
          criado_por?: string | null
          id?: string
          nome?: string
          periodo_base_fim?: string | null
          periodo_base_inicio?: string | null
          realizado_visao?: string
          status?: string
          tenant_id?: string
          tipo_base?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orcamentos_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      plano_atualizacoes: {
        Row: {
          atualizadas: number
          company_id: string | null
          created_at: string
          executado_por: string | null
          filename: string | null
          id: string
          inalteradas: number
          novas: number
          tenant_id: string
          total_arquivo: number
        }
        ComputedFields: never
        Insert: {
          atualizadas?: number
          company_id?: string | null
          created_at?: string
          executado_por?: string | null
          filename?: string | null
          id?: string
          inalteradas?: number
          novas?: number
          tenant_id: string
          total_arquivo?: number
        }
        Update: {
          atualizadas?: number
          company_id?: string | null
          created_at?: string
          executado_por?: string | null
          filename?: string | null
          id?: string
          inalteradas?: number
          novas?: number
          tenant_id?: string
          total_arquivo?: number
        }
        Relationships: [
          {
            foreignKeyName: "plano_atualizacoes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plano_atualizacoes_executado_por_fkey"
            columns: ["executado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plano_atualizacoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      plano_contas: {
        Row: {
          ativo: boolean
          classe_gasto: string | null
          classificacao: string
          codigo: string
          company_id: string | null
          conta_pai_classificacao: string | null
          created_at: string
          descricao: string
          dfc_atividade: string | null
          dfc_codigo: string | null
          dfc_nao_caixa: boolean
          id: string
          is_participante: boolean
          is_sintetica: boolean
          natureza: string
          nivel: number
          tenant_id: string
          tipo: string
          tipo_custo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          classe_gasto?: string | null
          classificacao: string
          codigo: string
          company_id?: string | null
          conta_pai_classificacao?: string | null
          created_at?: string
          descricao: string
          dfc_atividade?: string | null
          dfc_codigo?: string | null
          dfc_nao_caixa?: boolean
          id?: string
          is_participante?: boolean
          is_sintetica?: boolean
          natureza: string
          nivel?: number
          tenant_id: string
          tipo: string
          tipo_custo?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          classe_gasto?: string | null
          classificacao?: string
          codigo?: string
          company_id?: string | null
          conta_pai_classificacao?: string | null
          created_at?: string
          descricao?: string
          dfc_atividade?: string | null
          dfc_codigo?: string | null
          dfc_nao_caixa?: boolean
          id?: string
          is_participante?: boolean
          is_sintetica?: boolean
          natureza?: string
          nivel?: number
          tenant_id?: string
          tipo?: string
          tipo_custo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plano_contas_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plano_contas_dfc_codigo_fkey"
            columns: ["dfc_codigo"]
            isOneToOne: false
            referencedRelation: "dfc_catalogo"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "plano_contas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      plano_contas_descartadas: {
        Row: {
          codigo: string
          created_at: string
          descartado_por: string | null
          id: string
          motivo: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          created_at?: string
          descartado_por?: string | null
          id?: string
          motivo?: string | null
          tenant_id: string
        }
        Update: {
          codigo?: string
          created_at?: string
          descartado_por?: string | null
          id?: string
          motivo?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plano_contas_descartadas_descartado_por_fkey"
            columns: ["descartado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plano_contas_descartadas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      plano_padrao_referencia: {
        Row: {
          classificacao: string
          codigo: string
          conta_pai_classificacao: string | null
          descricao: string
          natureza: string
          nivel: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          classificacao: string
          codigo: string
          conta_pai_classificacao?: string | null
          descricao: string
          natureza: string
          nivel: number
          tipo: string
        }
        Update: {
          classificacao?: string
          codigo?: string
          conta_pai_classificacao?: string | null
          descricao?: string
          natureza?: string
          nivel?: number
          tipo?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company_id: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          telefone: string | null
          tenant_id: string | null
          tipo_usuario: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          telefone?: string | null
          tenant_id?: string | null
          tipo_usuario?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          telefone?: string | null
          tenant_id?: string | null
          tipo_usuario?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      relatorio_envios: {
        Row: {
          created_at: string
          detalhe: string | null
          email: string
          id: string
          relatorio_id: string
          status: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detalhe?: string | null
          email: string
          id?: string
          relatorio_id: string
          status?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          detalhe?: string | null
          email?: string
          id?: string
          relatorio_id?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "relatorio_envios_relatorio_id_fkey"
            columns: ["relatorio_id"]
            isOneToOne: false
            referencedRelation: "relatorios_executivos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relatorio_envios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      relatorio_modelos: {
        Row: {
          created_at: string
          id: string
          is_padrao: boolean
          nome: string
          secoes: NonNullable<Json>
          tenant_id: string
          textos: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_padrao?: boolean
          nome?: string
          secoes?: NonNullable<Json>
          tenant_id: string
          textos?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_padrao?: boolean
          nome?: string
          secoes?: NonNullable<Json>
          tenant_id?: string
          textos?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "relatorio_modelos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      relatorios_executivos: {
        Row: {
          company_id: string
          competencia: string
          conteudo: NonNullable<Json>
          created_at: string
          criado_por: string | null
          disponibilizado_em: string | null
          disponibilizado_por: string | null
          id: string
          modelo_id: string | null
          pdf_path: string | null
          status: string
          tenant_id: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          competencia: string
          conteudo?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          disponibilizado_em?: string | null
          disponibilizado_por?: string | null
          id?: string
          modelo_id?: string | null
          pdf_path?: string | null
          status?: string
          tenant_id: string
          titulo?: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          competencia?: string
          conteudo?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          disponibilizado_em?: string | null
          disponibilizado_por?: string | null
          id?: string
          modelo_id?: string | null
          pdf_path?: string | null
          status?: string
          tenant_id?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "relatorios_executivos_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relatorios_executivos_modelo_id_fkey"
            columns: ["modelo_id"]
            isOneToOne: false
            referencedRelation: "relatorio_modelos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relatorios_executivos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      saldo_inicial_uploads: {
        Row: {
          company_id: string
          created_at: string
          data_referencia: string
          diferenca: number
          encoding: string | null
          equilibrado: boolean
          erro_detalhe: string | null
          filename: string
          id: string
          status: string
          tenant_id: string
          total_ativo: number
          total_contas: number
          total_passivo_pl: number
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          data_referencia: string
          diferenca?: number
          encoding?: string | null
          equilibrado?: boolean
          erro_detalhe?: string | null
          filename: string
          id?: string
          status?: string
          tenant_id: string
          total_ativo?: number
          total_contas?: number
          total_passivo_pl?: number
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          data_referencia?: string
          diferenca?: number
          encoding?: string | null
          equilibrado?: boolean
          erro_detalhe?: string | null
          filename?: string
          id?: string
          status?: string
          tenant_id?: string
          total_ativo?: number
          total_contas?: number
          total_passivo_pl?: number
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saldo_inicial_uploads_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saldo_inicial_uploads_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      saldos_abertura: {
        Row: {
          classificacao: string | null
          company_id: string
          conta_codigo: string
          created_at: string
          data_referencia: string
          id: string
          is_participante: boolean
          origem_ecd: string | null
          saldo: number
          tenant_id: string
          upload_id: string | null
          valor_origem: number | null
        }
        ComputedFields: never
        Insert: {
          classificacao?: string | null
          company_id: string
          conta_codigo: string
          created_at?: string
          data_referencia: string
          id?: string
          is_participante?: boolean
          origem_ecd?: string | null
          saldo: number
          tenant_id: string
          upload_id?: string | null
          valor_origem?: number | null
        }
        Update: {
          classificacao?: string | null
          company_id?: string
          conta_codigo?: string
          created_at?: string
          data_referencia?: string
          id?: string
          is_participante?: boolean
          origem_ecd?: string | null
          saldo?: number
          tenant_id?: string
          upload_id?: string | null
          valor_origem?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "saldos_abertura_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saldos_abertura_origem_ecd_fkey"
            columns: ["origem_ecd"]
            isOneToOne: false
            referencedRelation: "ecd_importacao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saldos_abertura_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      saldos_mensais: {
        Row: {
          company_id: string
          competencia: string
          conta_codigo: string
          id: string
          movimento: number | null
          origem_ecd: string | null
          tenant_id: string
          total_creditos: number
          total_debitos: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          competencia: string
          conta_codigo: string
          id?: string
          movimento?: never
          origem_ecd?: string | null
          tenant_id: string
          total_creditos?: number
          total_debitos?: number
          updated_at?: string
        }
        Update: {
          company_id?: string
          competencia?: string
          conta_codigo?: string
          id?: string
          movimento?: never
          origem_ecd?: string | null
          tenant_id?: string
          total_creditos?: number
          total_debitos?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saldos_mensais_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saldos_mensais_origem_ecd_fkey"
            columns: ["origem_ecd"]
            isOneToOne: false
            referencedRelation: "ecd_importacao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saldos_mensais_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      segmentos: {
        Row: {
          created_at: string
          id: string
          nome: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "segmentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sistemas_contabeis: {
        Row: {
          created_at: string
          id: string
          layout: NonNullable<Json>
          nome: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          layout?: NonNullable<Json>
          nome: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          layout?: NonNullable<Json>
          nome?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sistemas_contabeis_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sped_files: {
        Row: {
          company_id: string
          competencia_fim: string | null
          competencia_inicio: string | null
          error_message: string | null
          file_url: string | null
          filename: string
          id: string
          processed_at: string | null
          status: string
          tenant_id: string
          uploaded_at: string
          uploaded_by: string | null
          validation_results: Json | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          competencia_fim?: string | null
          competencia_inicio?: string | null
          error_message?: string | null
          file_url?: string | null
          filename: string
          id?: string
          processed_at?: string | null
          status?: string
          tenant_id: string
          uploaded_at?: string
          uploaded_by?: string | null
          validation_results?: Json | null
        }
        Update: {
          company_id?: string
          competencia_fim?: string | null
          competencia_inicio?: string | null
          error_message?: string | null
          file_url?: string | null
          filename?: string
          id?: string
          processed_at?: string | null
          status?: string
          tenant_id?: string
          uploaded_at?: string
          uploaded_by?: string | null
          validation_results?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "sped_files_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sped_files_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_usuarios: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          tipo_usuario: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          tipo_usuario?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
          tipo_usuario?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_usuarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_usuarios_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          active: boolean
          created_at: string
          foto_url: string | null
          id: string
          logo_url: string | null
          max_companies: number
          max_users: number
          name: string
          perfil_ia: string | null
          plan: string
          plano_contas_modo: string
          primary_color: string
          site: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          foto_url?: string | null
          id?: string
          logo_url?: string | null
          max_companies?: number
          max_users?: number
          name: string
          perfil_ia?: string | null
          plan?: string
          plano_contas_modo?: string
          primary_color?: string
          site?: string | null
          slug: string
        }
        Update: {
          active?: boolean
          created_at?: string
          foto_url?: string | null
          id?: string
          logo_url?: string | null
          max_companies?: number
          max_users?: number
          name?: string
          perfil_ia?: string | null
          plan?: string
          plano_contas_modo?: string
          primary_color?: string
          site?: string | null
          slug?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      usuario_empresas: {
        Row: {
          company_id: string
          created_at: string
          id: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuario_empresas_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuario_empresas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuario_empresas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      usuario_funcoes: {
        Row: {
          funcao_id: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          funcao_id: string
          tenant_id: string
          user_id: string
        }
        Update: {
          funcao_id?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuario_funcoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuario_funcoes_tenant_id_funcao_id_fkey"
            columns: ["tenant_id", "funcao_id"]
            isOneToOne: false
            referencedRelation: "funcoes_acesso"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "usuario_funcoes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuario_funcoes_user_id_tenant_id_fkey"
            columns: ["user_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "tenant_usuarios"
            referencedColumns: ["user_id", "tenant_id"]
          },
        ]
      }
      usuario_permissoes: {
        Row: {
          habilitado: boolean
          id: string
          permissao: string
          tenant_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          habilitado?: boolean
          id?: string
          permissao: string
          tenant_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          habilitado?: boolean
          id?: string
          permissao?: string
          tenant_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuario_permissoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuario_permissoes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _garantir_sinteticas_interno: {
        Args: { _company_id?: string; _separador?: string; _tenant_id: string }
        Returns: Json
      }
      _num: { Args: { _v: number }; Returns: Json }
      _op: { Args: { _v: string }; Returns: Json }
      _par: { Args: { _v: string }; Returns: Json }
      _termo: { Args: { _linha: string }; Returns: Json }
      agregar_saldos_competencia: {
        Args: { _competencia: string; _upload_id: string }
        Returns: number
      }
      agregar_saldos_mensais: {
        Args: { _upload_id: string }
        Returns: undefined
      }
      alocar_conta_diario: {
        Args: { _codigo: string; _company_id: string; _destino: string }
        Returns: undefined
      }
      alocar_contas_diario_lote: {
        Args: {
          _classificacao_pai: string
          _codigos: string[]
          _company_id: string
        }
        Returns: Json
      }
      alternar_tenant_ativo: {
        Args: { _tenant_id: string }
        Returns: undefined
      }
      apagar_estrutura_padrao: {
        Args: { _classificacao: string; _papel: string }
        Returns: undefined
      }
      apagar_lote_lancamentos: {
        Args: { _limite?: number; _upload_id: string }
        Returns: number
      }
      apagar_lote_plano_contas: {
        Args: { _company_id: string; _limite?: number; _tenant_id: string }
        Returns: number
      }
      aplicar_depara_em_lote: {
        Args: { _company_id: string; _itens: Json }
        Returns: Json
      }
      aplicar_dfc_padrao: {
        Args: {
          _company_id?: string
          _sobrescrever?: boolean
          _tenant_id: string
        }
        Returns: Json
      }
      aprovar_contas_diario_empresa: {
        Args: { _company_id: string; _itens: Json }
        Returns: Json
      }
      aprovar_contas_novas: {
        Args: { _itens: Json; _tenant_id: string }
        Returns: Json
      }
      aprovar_contas_novas_lote: {
        Args: { _itens: Json; _tenant_id: string }
        Returns: Json
      }
      atualizar_conta_empresa: {
        Args: {
          _classe_gasto: string
          _codigo: string
          _company_id: string
          _descricao: string
          _dfc_codigo: string
          _tipo_custo: string
        }
        Returns: undefined
      }
      atualizar_plano_padrao: {
        Args: { _company_id: string; _rows: Json; _tenant_id: string }
        Returns: Json
      }
      carimbo_dados_empresa: {
        Args: { _company_id: string }
        Returns: {
          atualizado_em: string
          linhas: number
        }[]
      }
      cls_no_prefixo: {
        Args: { cls: string; prefixo: string }
        Returns: boolean
      }
      coletar_metricas_db: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      competencias_do_upload: {
        Args: { _upload_id: string }
        Returns: string[]
      }
      conferir_contas_diario: {
        Args: {
          _busca?: string
          _company_id: string
          _fim?: string
          _inicio?: string
          _offset?: number
        }
        Returns: {
          codigo: string
          creditos: number
          debitos: number
          destino_classificacao: string
          destino_codigo: string
          destino_nome: string
          ignorada: boolean
          lancamentos: number
          nome: string
          tipo_esperado: string
          total: number
        }[]
      }
      contas_novas_da_empresa: {
        Args: { _company_id: string; _limite?: number; _tenant_id: string }
        Returns: {
          codigo: string
          empresas: string
          historico_exemplo: string
          lancamentos: number
          movimento: number
          nome_sugerido: string
          pai_sugerido: string
          primeira_competencia: string
          tipo_sugerido: string
          ultima_competencia: string
        }[]
      }
      contas_novas_do_diario: {
        Args: { _limite?: number; _tenant_id: string }
        Returns: {
          codigo: string
          empresas: string
          historico_exemplo: string
          lancamentos: number
          movimento: number
          primeira_competencia: string
          ultima_competencia: string
        }[]
      }
      correcoes_encerramento: {
        Args: { _company_id: string; _periodos: string[] }
        Returns: {
          competencia: string
          conta_codigo: string
          creditos: number
          debitos: number
        }[]
      }
      criar_conta_empresa: {
        Args: {
          _codigo_origem: string
          _company_id: string
          _conta_padrao: string
          _descricao: string
        }
        Returns: string
      }
      criar_conta_empresa_sintetica: {
        Args: {
          _classe_gasto?: string
          _company_id: string
          _descricao: string
          _dfc_codigo?: string
          _sintetica: string
          _tipo_custo?: string
        }
        Returns: string
      }
      definir_dfc_classificacao: {
        Args: {
          _classificacao: string
          _company_id?: string
          _dfc_codigo: string
          _tenant_id: string
        }
        Returns: Json
      }
      definir_dfc_sintetica: {
        Args: {
          _classificacao: string
          _company_id?: string
          _dfc_codigo: string
          _sobrescrever?: boolean
          _tenant_id: string
        }
        Returns: Json
      }
      depara_carregar_origem: {
        Args: { _company_id: string; _contas: Json }
        Returns: Json
      }
      depara_pendencias: {
        Args: { _company_id: string; _limite?: number }
        Returns: {
          classificacao: string
          codigo: string
          descricao: string
          movimento: number
          sugestao_codigo: string
          sugestao_descricao: string
          tipo: string
        }[]
      }
      depara_traducao: {
        Args: { _company_id: string }
        Returns: {
          conta_codigo: string
          conta_padrao_codigo: string
          ignorada: boolean
          origem: string
        }[]
      }
      depara_traducao_pagina: {
        Args: { _company_id: string; _depois?: string; _limite?: number }
        Returns: {
          conta_codigo: string
          conta_padrao_codigo: string
          ignorada: boolean
          origem: string
        }[]
      }
      descartar_contas_novas: {
        Args: { _codigos: string[]; _motivo?: string; _tenant_id: string }
        Returns: Json
      }
      desvincular_colaborador_tenant: {
        Args: { _tenant_id: string; _user_id: string }
        Returns: undefined
      }
      dfc_alocar_automatico: {
        Args: {
          _company_id?: string
          _sobrescrever?: boolean
          _tenant_id: string
        }
        Returns: Json
      }
      dfc_analiticas_sem_codigo: {
        Args: {
          _busca?: string
          _company_id?: string
          _limite?: number
          _tenant_id: string
        }
        Returns: {
          classificacao: string
          codigo: string
          conta_pai: string
          descricao: string
          tipo: string
        }[]
      }
      dfc_cobertura: {
        Args: { _company_id?: string; _tenant_id: string }
        Returns: Json
      }
      dfc_efetivo: {
        Args: {
          _company_id?: string
          _somente_balanco?: boolean
          _tenant_id: string
        }
        Returns: {
          ambiguo: boolean
          analiticas: number
          bloco: string
          classificacao: string
          classificacao_vinculo: string
          codigo_dfc: string
          com_movimento: number
          contas: number
          descricao: string
          descricao_dfc: string
          origem: string
        }[]
      }
      dfc_efetivo_escopo: {
        Args: {
          _company_mov: string
          _escopo_plano: string
          _somente_balanco?: boolean
          _tenant_id: string
        }
        Returns: {
          ambiguo: boolean
          analiticas: number
          bloco: string
          classificacao: string
          classificacao_vinculo: string
          codigo_dfc: string
          com_movimento: number
          contas: number
          descricao: string
          descricao_dfc: string
          origem: string
        }[]
      }
      dfc_exportar: {
        Args: {
          _company_id?: string
          _somente_balanco?: boolean
          _tenant_id: string
        }
        Returns: {
          ambiguo: boolean
          analiticas: number
          bloco: string
          classificacao: string
          classificacao_vinculo: string
          codigo_dfc: string
          com_movimento: number
          contas: number
          descricao: string
          descricao_dfc: string
          origem: string
        }[]
      }
      dfc_exportar_contas: {
        Args: { _company_id?: string; _limite?: number; _tenant_id: string }
        Returns: {
          classificacao: string
          codigo: string
          codigo_efetivo: string
          codigo_na_conta: string
          descricao: string
          em_vigor: boolean
        }[]
      }
      dfc_importar_vinculos: {
        Args: {
          _company_id?: string
          _linhas: Json
          _substituir?: boolean
          _tenant_id: string
        }
        Returns: Json
      }
      dfc_mapa: {
        Args: { _company_id: string }
        Returns: {
          classificacao: string
          codigo_dfc: string
          origem: string
        }[]
      }
      dfc_normalizar: {
        Args: { _company_id?: string; _tenant_id: string }
        Returns: Json
      }
      dfc_resolucao: {
        Args: { _company_id?: string; _tenant_id: string }
        Returns: {
          ambiguo: boolean
          classificacao: string
          codigo_dfc: string
          origem: string
        }[]
      }
      dfc_sinteticas_pendentes: {
        Args: { _company_id?: string; _limite?: number; _tenant_id: string }
        Returns: {
          analiticas_sem_codigo: number
          analiticas_total: number
          classificacao: string
          descricao: string
          dfc_codigo: string
          nivel: number
          tipo: string
        }[]
      }
      drilldown_contas: {
        Args: {
          _classificacao: string
          _company_id: string
          _competencia_max?: string
          _competencia_min?: string
        }
        Returns: {
          classificacao: string
          codigo: string
          descricao: string
        }[]
      }
      drilldown_saldo_mensal: {
        Args: {
          _codigos: string[]
          _company_id: string
          _competencia_max: string
          _competencia_min: string
        }
        Returns: {
          competencia: string
          conta_codigo: string
          credito: number
          debito: number
          do_ecd: boolean
          motivo: string
        }[]
      }
      ecd_alocar_automatico: {
        Args: { _importacao_id: string; _refazer?: boolean }
        Returns: Json
      }
      ecd_alocar_por_grupo: {
        Args: {
          _importacao_id: string
          _minimo?: number
          _so_conferir?: boolean
        }
        Returns: Json
      }
      ecd_apagar_arquivo_lote: {
        Args: { _importacao_id: string; _limite?: number }
        Returns: number
      }
      ecd_apagar_diario_mes: {
        Args: {
          _competencia?: string
          _importacao_id: string
          _limite?: number
        }
        Returns: number
      }
      ecd_aplicar: {
        Args: {
          _forcar?: boolean
          _importacao_id: string
          _substituir?: boolean
        }
        Returns: Json
      }
      ecd_aplicar_abertura: { Args: { _importacao_id: string }; Returns: Json }
      ecd_aplicar_mes: {
        Args: {
          _competencia: string
          _importacao_id: string
          _substituir?: boolean
        }
        Returns: Json
      }
      ecd_aplicar_preparar: {
        Args: { _forcar?: boolean; _importacao_id: string }
        Returns: Json
      }
      ecd_classificar: { Args: { _importacao_id: string }; Returns: number }
      ecd_conferencia: { Args: { _importacao_id: string }; Returns: Json }
      ecd_conferir_natureza: {
        Args: { _importacao_id: string }
        Returns: {
          cod_nat: string
          conta_codigo: string
          conta_nome: string
          destino_cls: string
          destino_codigo: string
          destino_nome: string
          destino_tipo: string
          movimento: number
          natureza_nome: string
          observacao: string
          tipo_esperado: string
        }[]
      }
      ecd_conta_resultado: {
        Args: { _classificacao: string; _codigo: string }
        Returns: boolean
      }
      ecd_contar_automaticas: {
        Args: { _importacao_id: string }
        Returns: number
      }
      ecd_criar_participantes: {
        Args: { _importacao_id: string }
        Returns: number
      }
      ecd_dc_movimento: {
        Args: {
          _creditos: number
          _debitos: number
          _resultado: boolean
          _saldo_final: number
          _saldo_inicial: number
          _zerar?: string
        }
        Returns: {
          credito: number
          debito: number
        }[]
      }
      ecd_debito_credito_dre: {
        Args: {
          _conta_resultado: boolean
          _creditos: number
          _debitos: number
          _saldo_final: number
          _saldo_inicial: number
        }
        Returns: {
          credito: number
          debito: number
        }[]
      }
      ecd_desfazer: { Args: { _importacao_id: string }; Returns: Json }
      ecd_diagnostico: {
        Args: { _importacao_id: string; _limite?: number }
        Returns: Json
      }
      ecd_encerramento: { Args: { _importacao_id: string }; Returns: Json }
      ecd_estado_diario: { Args: { _importacao_id: string }; Returns: Json }
      ecd_excluir_importacao: {
        Args: { _importacao_id: string }
        Returns: Json
      }
      ecd_excluir_mes: {
        Args: { _competencia: string; _importacao_id: string }
        Returns: Json
      }
      ecd_fechar_aplicacao: {
        Args: { _importacao_id: string; _lancamentos?: number }
        Returns: Json
      }
      ecd_forma: { Args: { _importacao_id: string }; Returns: Json }
      ecd_gravar_lancamentos: {
        Args: {
          _importacao_id: string
          _linhas: Json
          _primeiro_bloco?: boolean
        }
        Returns: Json
      }
      ecd_gravar_referencias: {
        Args: { _importacao_id: string; _refs: Json }
        Returns: Json
      }
      ecd_grupo_destino: {
        Args: { _importacao_id: string }
        Returns: {
          cod_nat: string
          codigo: string
          descricao: string
          galho_no_arquivo: string
          grupo_classificacao: string
          grupo_descricao: string
          nota: number
          tipo_alvo: string
        }[]
      }
      ecd_importar: {
        Args: {
          _arquivo_nome: string
          _cabecalho: Json
          _company_id: string
          _contas: Json
          _saldos: Json
        }
        Returns: Json
      }
      ecd_marcar_encerramento: {
        Args: { _importacao_id: string }
        Returns: number
      }
      ecd_materializar_lancamentos: {
        Args: { _importacao_id: string }
        Returns: Json
      }
      ecd_materializar_lote: {
        Args: { _depois?: number; _importacao_id: string; _limite?: number }
        Returns: Json
      }
      ecd_movimento_por_conta: {
        Args: { _depois?: string; _importacao_id: string; _limite?: number }
        Returns: {
          codigo: string
          fim: number
          mov: number
        }[]
      }
      ecd_normalizar_texto: { Args: { _s: string }; Returns: string }
      ecd_palavras: { Args: { _s: string }; Returns: string[] }
      ecd_preparar_diario: { Args: { _importacao_id: string }; Returns: Json }
      ecd_rematerializar_destinos: {
        Args: { _destinos: string[]; _importacao_id: string }
        Returns: Json
      }
      ecd_resumo_natureza: { Args: { _importacao_id: string }; Returns: Json }
      ecd_similaridade: { Args: { _a: string; _b: string }; Returns: number }
      ecd_sugerir_depara: {
        Args: { _importacao_id: string; _refazer?: boolean }
        Returns: Json
      }
      ecd_tipo_do_cod_nat: { Args: { _cod_nat: string }; Returns: string }
      ecd_titulo: { Args: { _s: string }; Returns: string }
      ecd_upload_do_ecd: { Args: { _importacao_id: string }; Returns: string }
      ecd_vinculo_do_robo: { Args: { _observacao: string }; Returns: boolean }
      emails_com_acesso_empresa: {
        Args: { _company_id: string }
        Returns: {
          email: string
          nome: string
          user_id: string
        }[]
      }
      encerramentos_da_empresa: {
        Args: { _company_id: string }
        Returns: {
          competencia: string
        }[]
      }
      escopo_plano_empresa: { Args: { _company_id: string }; Returns: Json }
      excluir_conta_empresa: {
        Args: { _codigo: string; _company_id: string }
        Returns: Json
      }
      fechar_upload_diario: { Args: { _upload_id: string }; Returns: Json }
      filtrar_contas_diario: {
        Args: {
          _busca?: string
          _company_id: string
          _divergentes?: boolean
          _fim?: string
          _inicio?: string
          _offset?: number
          _tipo?: string
        }
        Returns: {
          codigo: string
          creditos: number
          debitos: number
          destino_classificacao: string
          destino_codigo: string
          destino_nome: string
          ignorada: boolean
          lancamentos: number
          nome: string
          tipo_esperado: string
          total: number
        }[]
      }
      finalizar_upload_diario: { Args: { _upload_id: string }; Returns: Json }
      garantir_contas_agregadoras: {
        Args: { _tenant_id: string }
        Returns: Json
      }
      garantir_sinteticas_faltantes: {
        Args: { _company_id?: string; _separador?: string; _tenant_id: string }
        Returns: Json
      }
      get_my_company_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_my_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_my_tenant_id: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      herdar_dfc_da_sintetica: {
        Args: {
          _company_id?: string
          _tenant_id: string
          _todos_escopos?: boolean
        }
        Returns: Json
      }
      indicador_alocar: {
        Args: { _company_id: string; _itens: Json }
        Returns: Json
      }
      indicador_consolidar: { Args: { _simular?: boolean }; Returns: Json }
      indicador_snapshot: { Args: { _company_id: string }; Returns: Json }
      indicadores_da_empresa: {
        Args: { _company_id: string }
        Returns: {
          alocado: boolean
          categoria: string
          descricao: string
          escopo: string
          faixas: Json
          formula: Json
          id: string
          is_padrao: boolean
          modo_analise: string
          nome: string
          ordem: number
          revisar_contas: boolean
          visibilidade: string
        }[]
      }
      inferir_alocacao_gasto: {
        Args: { _cls: string; _descricao: string }
        Returns: {
          classe: string
          tipo: string
        }[]
      }
      is_orkestria_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      limpar_plano_contas: {
        Args: { _company_id?: string; _limite?: number; _tenant_id: string }
        Returns: number
      }
      listar_vinculos_tenant: {
        Args: { _tenant_id: string }
        Returns: {
          ativo_aqui: boolean
          email: string
          full_name: string
          user_id: string
        }[]
      }
      marcar_participantes_origem: {
        Args: { _company_id: string }
        Returns: number
      }
      minhas_permissoes_efetivas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      mover_grupo_plano: {
        Args: {
          _aplicar?: boolean
          _de: string
          _para: string
          _tenant_id: string
        }
        Returns: Json
      }
      norm_busca: { Args: { _t: string }; Returns: string }
      norm_gasto: { Args: { s: string }; Returns: string }
      obter_saude_db: { Args: Record<PropertyKey, never>; Returns: Json }
      papel_no_tenant: {
        Args: { _tenant_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      periodos_da_empresa: {
        Args: { _company_id: string }
        Returns: {
          competencia: string
          fonte: string
        }[]
      }
      plano_agregadoras: {
        Args: { _tenant_id: string }
        Returns: {
          classificacao: string
          participantes: number
        }[]
      }
      plano_buscar_contas: {
        Args: { _company_id: string; _limite?: number; _termo: string }
        Returns: {
          classificacao: string
          codigo: string
          descricao: string
          is_participante: boolean
        }[]
      }
      plano_cobertura: { Args: { _company_id: string }; Returns: Json }
      plano_criar_agregadoras: { Args: { _tenant_id: string }; Returns: number }
      plano_escopo: {
        Args: { _company_id: string }
        Returns: {
          company_scope: string
          separador: string
          tenant_id: string
        }[]
      }
      plano_grupos_destino: {
        Args: { _company_id?: string; _tenant_id: string }
        Returns: {
          classificacao: string
          codigo_dfc: string
          demonstracao: string
          descricao_dfc: string
          galho: string
        }[]
      }
      plano_padrao_resumo: { Args: { _tenant_id: string }; Returns: Json }
      pode_acessar_empresa: { Args: { _company_id: string }; Returns: boolean }
      pode_gerenciar_empresa: {
        Args: { _company_id: string }
        Returns: boolean
      }
      pode_gerenciar_tenant: { Args: { _tenant_id: string }; Returns: boolean }
      pode_ler_empresa: { Args: { _company_id: string }; Returns: boolean }
      pode_ler_escopo: {
        Args: { _company_id: string; _tenant_id: string }
        Returns: boolean
      }
      pode_ler_tenant: { Args: { _tenant_id: string }; Returns: boolean }
      pode_tenant: { Args: { _tenant_id: string }; Returns: boolean }
      prefixo_empresa: { Args: { _company_id: string }; Returns: string }
      promover_plano_empresa: { Args: { _company_id: string }; Returns: Json }
      replicar_estrutura_tenant: {
        Args: { _destino: string; _origem: string }
        Returns: Json
      }
      reprocessar_divergentes_diario: {
        Args: { _company_id: string; _preservar_manuais?: boolean }
        Returns: Json
      }
      restaurar_conta_descartada: {
        Args: { _codigo: string; _tenant_id: string }
        Returns: Json
      }
      reverter_saldos_competencia: {
        Args: { _competencia: string; _upload_id: string }
        Returns: number
      }
      reverter_upload_diario: {
        Args: { _upload_id: string }
        Returns: undefined
      }
      revincular_dfc: {
        Args: {
          _company_id?: string
          _tenant_id: string
          _todos_escopos?: boolean
        }
        Returns: Json
      }
      revisar_hierarquia_plano: {
        Args: { _aplicar?: boolean; _tenant_id: string }
        Returns: Json
      }
      salvar_estrutura_padrao: {
        Args: {
          _classificacao: string
          _demonstracao: string
          _ordem: number
          _papel: string
          _papel_anterior?: string
          _rotulo: string
          _tipo_linha: string
        }
        Returns: undefined
      }
      saude_ocupacao: { Args: { _tenant_id: string }; Returns: Json }
      semear_dfc_padrao: { Args: { _tenant_id?: string }; Returns: Json }
      semear_indicadores_globais: {
        Args: { _substituir?: boolean; _tenant_id: string }
        Returns: Json
      }
      semear_indicadores_padrao: {
        Args: { _company_id: string; _substituir?: boolean }
        Returns: Json
      }
      semear_plano_padrao: {
        Args: { _substituir?: boolean; _tenant_id: string }
        Returns: Json
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      similarity_simples: { Args: { _a: string; _b: string }; Returns: number }
      sinteticas_do_plano_padrao: {
        Args: { _tenant_id: string }
        Returns: {
          classificacao: string
          codigo: string
          descricao: string
          filhos: number
          tipo: string
        }[]
      }
      sou_cliente: { Args: Record<PropertyKey, never>; Returns: boolean }
      tipo_participante_diario: { Args: { _codigo: string }; Returns: string }
      unaccent_simples: { Args: { _s: string }; Returns: string }
      uploads_incompletos: {
        Args: { _company_id: string }
        Returns: {
          criado_em: string
          filename: string
          id: string
          lancamentos_esperados: number
          lancamentos_gravados: number
          status: string
        }[]
      }
      vincular_colaborador_tenant: {
        Args: { _email: string; _tenant_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "orkestria_admin" | "tenant_admin" | "client"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["orkestria_admin", "tenant_admin", "client"],
    },
  },
} as const
