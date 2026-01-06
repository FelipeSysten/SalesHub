
import { createClient } from '@supabase/supabase-js';

// Utilizando os valores exatos fornecidos na configuração do ambiente
const supabaseUrl = 'https://tgtrysdsgffwtkxeflja.supabase.co';
const supabaseAnonKey = 'sb_publishable_prR_nVVRGAPBnKNXW-0U5Q_oawWc3Z9';

// Inicialização do cliente Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
