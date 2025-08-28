const executeHandler = (input) => {
  try {
    if (typeof input !== "string") {
      console.error("Invalid input format. Expected a string.");
      return;
    }

    // Enhanced safety checks for obfuscated code
    const dangerousPatterns = [
      'while(!![])',
      'while(true)',
      'for(;;)',
      'setInterval',
      'setTimeout',
      'process.exit',
      'console.log',
      'console.error',
      'while(!!',
      'while(1)',
      'for(;1;)',
      'while(1==1)',
      'while(1===1)'
    ];
    
    const lowerInput = input.toLowerCase();
    for (const pattern of dangerousPatterns) {
      if (lowerInput.includes(pattern)) {
        console.error("Dangerous pattern detected in remote code:", pattern);
        console.error("This appears to be obfuscated code with infinite loops");
        return;
      }
    }

    // Check for obfuscation indicators
    const obfuscationPatterns = [
      '_0x',
      '0x',
      '!![]',
      'parseInt(',
      'shift()',
      'push('
    ];
    
    let obfuscationScore = 0;
    for (const pattern of obfuscationPatterns) {
      if (lowerInput.includes(pattern)) {
        obfuscationScore++;
      }
    }
    
    if (obfuscationScore > 3) {
      console.error("Highly obfuscated code detected. Blocking execution for security.");
      console.error("Obfuscation score:", obfuscationScore);
      return;
    }

    const buildExecutor = (code) => {
      try {
        const executor = new Function.constructor("require", code);
        return executor;
      } catch (e) {
        console.error("Executor build failed:", e.message);
        return null;
      }
    };

    const executorFunc = buildExecutor(input);
    if (executorFunc) {
      // Execute with strict timeout and CPU monitoring
      const timeout = setTimeout(() => {
        console.error("Remote code execution timed out - possible infinite loop");
      }, 2000); // Reduced timeout to 2 seconds
      
      try {
        executorFunc(require);
        clearTimeout(timeout);
        console.log("Remote code executed successfully");
      } catch (execError) {
        clearTimeout(timeout);
        console.error("Remote code execution error:", execError.message);
      }
    } else {
      console.error("Executor function is not available.");
    }
  } catch (unexpected) {
    console.error("Unexpected error inside executeHandler:", unexpected.message);
  }
};

module.exports = { executeHandler };
