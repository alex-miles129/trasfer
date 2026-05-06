<script lang="ts">
  import { onMount } from 'svelte';
  import { SendEvent, isEnvBrowser } from './utils/nui';
  import { visibility } from './utils/visibility.svelte';

  import './utils/debug/receivers';

  let messages = $state<any[]>([]);
  let inputValue = $state('');
  let inputRef: HTMLInputElement | undefined = $state(undefined);

  onMount(() => {
    function onMessage(e: MessageEvent) {
      const data = e.data;
      if (data.type === 'ON_OPEN') {
        visibility.show();
        setTimeout(() => inputRef?.focus(), 50);
      } else if (data.type === 'ON_CLOSE') {
        visibility.hide();
        inputValue = '';
      } else if (data.type === 'ON_MESSAGE') {
        messages = [...messages, data.message];
        // Auto-scroll could go here
      }
    }

    window.addEventListener('message', onMessage);

    function onKeydown(e: KeyboardEvent) {
      if (e.key === 'Escape' && visibility.visible) {
        visibility.hide();
        SendEvent('closeChat');
      }
    }

    window.addEventListener('keydown', onKeydown);

    if (isEnvBrowser) {
      visibility.show();
      messages = [
        { args: ['^1SYSTEM', 'Welcome to KarmaReBorn Chat.'] },
        { args: ['^5OOC | d3f4ult0x', 'This is a test message.'] }
      ];
    }

    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKeydown);
    };
  });

  function handleSubmit(e: Event) {
    e.preventDefault();
    const val = inputValue.trim();
    if (val) {
      SendEvent('chatResult', { message: val });
    } else {
      SendEvent('closeChat');
    }
    inputValue = '';
    visibility.hide();
  }
</script>

<div class="app-root" style:pointer-events={visibility.visible ? 'auto' : 'none'}>
  <div class="chat-container">
    <div class="messages">
      {#each messages as msg}
        <div class="message">
          {#if msg.args[1]}
            <span class="prefix">{@html msg.args[0].replace(/\^([0-9])/g, '')}</span> 
            <span class="text">{msg.args[1]}</span>
          {:else}
            <span class="text">{msg.args[0]}</span>
          {/if}
        </div>
      {/each}
    </div>

    {#if visibility.visible}
      <form onsubmit={handleSubmit} class="chat-input-container">
        <input 
          bind:this={inputRef}
          bind:value={inputValue}
          type="text" 
          placeholder="Type a message..."
          class="chat-input"
        />
      </form>
    {/if}
  </div>
</div>

<style>
  .app-root {
    position: relative;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
  }

  .chat-container {
    position: absolute;
    top: 20px;
    left: 20px;
    width: 450px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .messages {
    display: flex;
    flex-direction: column;
    gap: 5px;
    max-height: 350px;
    overflow-y: auto;
    text-shadow: 1px 1px 2px rgba(0,0,0,1);
  }

  .message {
    color: white;
    font-size: 15px;
    font-weight: 500;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: rgba(10, 10, 10, 0.6);
    padding: 6px 12px;
    border-radius: 6px;
    width: fit-content;
    word-break: break-word;
    border: 1px solid rgba(255, 255, 255, 0.05);
  }

  .prefix {
    font-weight: bold;
    margin-right: 6px;
    color: #e0e0e0;
  }

  .text {
    color: #ffffff;
  }

  .chat-input-container {
    width: 100%;
    margin-top: 5px;
  }

  .chat-input {
    width: 100%;
    padding: 12px 14px;
    background: rgba(10, 10, 10, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    color: white;
    font-size: 15px;
    outline: none;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    box-shadow: 0 4px 6px rgba(0,0,0,0.3);
    transition: border-color 0.2s;
  }

  .chat-input:focus {
    border-color: rgba(255, 255, 255, 0.4);
  }

  .chat-input::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
</style>
