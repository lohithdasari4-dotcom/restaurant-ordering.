
// AVON CAFE SUPABASE CONFIGURATION

window.SUPABASE_URL = "https://cublrmeebgucdbltkwxa.supabase.co";

window.SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

window.supabaseClient = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_ANON_KEY
);
