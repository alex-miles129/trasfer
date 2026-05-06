import { mount } from 'svelte';
import App from './App.svelte';
import './styles/index.css';

const app = mount(App, {
  target: document.body,
});

export default app;
