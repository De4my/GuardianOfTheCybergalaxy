// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://chgwejcsshkinikmlpbv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZ3dlamNzc2hraW5pa21scGJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk3MzMzNTMsImV4cCI6MjA2NTMwOTM1M30.YDD7cJRMqf5gpJjk0pbP9yY0bk5M87WsigpflOswRsE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);