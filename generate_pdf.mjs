import puppeteer from 'puppeteer';

(async () => {
  const downloadPath = "c:\\Users\\morer\\.gemini\\antigravity\\brain\\f99e6957-5788-4d4a-a2b1-b9ab7bb9ad8d";
  
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  const client = await page.target().createCDPSession();
  await client.send('Page.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: downloadPath,
  });

  await page.setViewport({ width: 1400, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  
  // Tab Configuración
  const configTabButton = await page.evaluateHandle(() => {
    return Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Configuración'));
  });
  await configTabButton.click();
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Fill forms via evaluate for speed and avoiding strict selectors
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    const textareas = document.querySelectorAll('textarea');
    
    const setReactValue = (el, val) => {
      let lastValue = el.value;
      el.value = val;
      let event = new Event('input', { bubbles: true });
      event.simulated = true;
      let tracker = el._valueTracker;
      if (tracker) tracker.setValue(lastValue);
      el.dispatchEvent(event);
    };

    Array.from(inputs).forEach(input => {
      if(input.placeholder.includes('Taller')) setReactValue(input, 'Crédito Limpio Plus');
      if(input.placeholder.includes('Montevideo')) setReactValue(input, 'Estados Unidos y Puerto Rico');
    });

    Array.from(textareas).forEach(ta => {
      if(ta.placeholder.includes('Diagnóstico')) setReactValue(ta, 'Sistema Legal de Disputas Aceleradas con IA');
      if(ta.placeholder.includes('Arreglamos')) setReactValue(ta, 'Aumentamos tu score 100+ puntos en 45 días');
      if(ta.placeholder.includes('200 clientes')) setReactValue(ta, '500+ latinos compraron su casa');
      if(ta.placeholder.includes('Garantía total')) setReactValue(ta, 'Garantía 100% por contrato');
      if(ta.placeholder.includes('Dueños de autos')) setReactValue(ta, 'Latinos en USA con mal crédito por deudas médicas');
      if(ta.placeholder.includes('Los talleres')) setReactValue(ta, 'El banco les prohíbe el crédito por pequeñas colecciones pasadas');
    });
  });

  await new Promise(resolve => setTimeout(resolve, 500));

  // Click Generar Guion
  const generarBtn = await page.evaluateHandle(() => {
    return Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Generar Guion VSL Mágico'));
  });
  await generarBtn.click();
  
  console.log('Esperando generación de IA (puede demorar hasta 40s)...');
  
  // Wait until "Generar PDF" button appears
  await page.waitForFunction(() => {
    return Array.from(document.querySelectorAll('button')).some(b => b.textContent.includes('Generar PDF'));
  }, { timeout: 60000 });

  console.log('Generación exitosa. Imprimiendo PDF nativo...');
  
  // Hide UI and show the PDF export wrapper properly without breaking React/Tailwind
  await page.addStyleTag({ content: `
    header, main, [role="dialog"] { display: none !important; }
    #pdf-export-content-wrapper { 
      display: block !important; 
      position: relative !important; 
      top: 0 !important; 
      left: 0 !important; 
      opacity: 1 !important;
      z-index: 50 !important;
    }
    body { background-color: white !important; }
  `});

  await new Promise(r => setTimeout(r, 3000)); // wait for framer motion and images to settle in the new visible block

  await page.pdf({
    path: downloadPath + '\\VSL_Restauracion_Credito.pdf',
    printBackground: true,
    width: '1200px',
    height: '1600px'
  });

  await browser.close();
  console.log('Terminado nativamente.');
})();
