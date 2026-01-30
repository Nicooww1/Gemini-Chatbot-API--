document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  const conversation = [];

  const appendMessage = (text, sender) => {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `${sender}-message`);
    messageElement.textContent = text;
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  };

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = userInput.value.trim();

    if (!userMessage) {
      return;
    }

    appendMessage(userMessage, 'user');
    conversation.push({ role: 'user', text: userMessage });
    userInput.value = '';

    const thinkingMessage = appendMessage('Thinking...', 'bot');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversation }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();

      const formatBotResponse = (text) => {
        let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formattedText = formattedText.replace(/\n/g, '<br>');
        return formattedText;
      };

      if (data && data.result) {
        const formattedResponse = formatBotResponse(data.result);
        thinkingMessage.innerHTML = formattedResponse;
        conversation.push({ role: 'model', text: data.result });
      } else {
        thinkingMessage.textContent = 'Sorry, no response received.';
      }
    } catch (error) {
      thinkingMessage.textContent = 'Failed to get response from server.';
      console.error('Error:', error);
    }
  });
});