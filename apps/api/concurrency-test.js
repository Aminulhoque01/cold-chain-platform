
const url =
  "http://localhost:5000/api/rescue/6b261f0041bdff388257a53c/execute";

const payload = {
  executedBy: "DISPATCHER-TEST",
};

async function executeRequest(requestNumber) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    return {
      request: requestNumber,
      status: response.status,
      response: data,
    };
  } catch (error) {
    return {
      request: requestNumber,
      error: error.message,
    };
  }
}

async function runConcurrencyTest() {
  console.log("Starting concurrent execution test...");

  const results = await Promise.all([
    executeRequest(1),
    executeRequest(2),
  ]);

  console.log(JSON.stringify(results, null, 2));
}

runConcurrencyTest();
