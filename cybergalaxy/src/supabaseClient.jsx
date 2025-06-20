// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://accispquwzkovjfxiajk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjY2lzcHF1d3prb3ZqZnhpYWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2NDMxMjcsImV4cCI6MjA2NDIxOTEyN30.i9c3iyeuiKbo9HIgmrm5Tsz4YhGyU2XnRiE8N43yKPE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);