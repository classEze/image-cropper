interface RuntimeConfig {
  [key: string]: unknown; 
}
interface Window {
  RUNTIME_CONFIG: RuntimeConfig;
}