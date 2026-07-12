import { mount } from 'svelte';

import Example from './Example.svelte';
import './style.css';

mount(Example, { target: document.querySelector('#app')! });
