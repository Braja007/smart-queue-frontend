import { useEffect, useRef } from 'react';

let toastId = 0;

// Global toast emitter
const listeners = new Set();
export function toast(msg, type = 'success') {
  listeners.forEach(fn => fn({ id: ++toastId, msg, type }));
}

export default function Toast() {
  const [items, setItems] = [[], () => {}];
  const itemsRef = useRef([]);
  const setItems2 = (fn) => {
    itemsRef.current = typeof fn === 'function' ? fn(itemsRef.current) : fn;
    render();
  };
  const containerRef = useRef(null);

  function render() {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = '';
    itemsRef.current.forEach(item => {
      const el = document.createElement('div');
      el.className = `toast toast-${item.type}`;
      el.innerHTML = `<span>${item.msg}</span><span class="toast-x">×</span>`;
      el.querySelector('.toast-x').onclick = () => remove(item.id);
      containerRef.current.appendChild(el);
      requestAnimationFrame(() => el.classList.add('visible'));
    });
  }

  function remove(id) {
    setItems2(prev => prev.filter(i => i.id !== id));
  }

  useEffect(() => {
    const handler = (item) => {
      setItems2(prev => [...prev, item]);
      setTimeout(() => remove(item.id), 4000);
    };
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  return <div className="toast-area" ref={containerRef} />;
}
