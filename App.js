import { StatusBar } from 'expo-status-bar';
import App from './src/navigation/AppNavigator';

export default function Root() {
  return (
    <>
      <StatusBar style="dark" backgroundColor="#FAFAF8" />
      <App />
    </>
  );
}
