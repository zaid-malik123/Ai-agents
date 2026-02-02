import { GoogleGenAI } from "@google/genai";

const API_KEY = "AIzaSyCDWJdJTPLT4ez45mDV0HHCwP0bSMszdko";

export async function getOrderStatus({ orderId }) {
  const orders = {
    101: "Placed",
    102: "Shipped",
    103: "Delivered",
  };

  return {
    orderId,
    status: orders[orderId] || "Order not found",
  };
}

export async function updateOrderStatus({ orderId, status }) {
  const validStatus = ["Placed", "Shipped", "Delivered"];

  if (!validStatus.includes(status)) {
    return { error: "Invalid status" };
  }

  return {
    success: true,
    orderId,
    newStatus: status,
  };
}

export async function cancelOrder({ orderId }) {
  const status = "Placed"; // assume agent fetched earlier

  if (status === "Delivered") {
    return {
      success: false,
      message: "Delivered order cannot be cancelled",
    };
  }

  return {
    success: true,
    orderId,
    message: "Order cancelled successfully",
  };
}

const checkOrderStatus = {
  name: "check_order_status",
  description: "Check the status of a user's order using orderId",
  parameters: {
    type: "object",
    properties: {
      orderId: {
        type: "string",
        description: "The unique ID of the order",
      },
    },
    required: ["orderId"],
  },
};

const updateStatus = {
  name: "update_order_status",
  description: "update the status of a user's order using orderId",
  parameters: {
    type: "object",
    properties: {
      orderId: {
        type: "string",
        description: "The unique ID of the order",
      },
      status: {
        type: "string",
        description: "status of the order",
      },
    },
    required: ["orderId", "status"],
  },
};

const cancelUserOrder = {
  name: "cancel_order",
  description: "Cancel a user's order if it is not delivered",
  parameters: {
    type: "object",
    properties: {
      orderId: {
        type: "string",
        description: "The unique ID of the order",
      },
    },
    required: ["orderId"],
  },
};

const tools = [
  {
    functionDeclarations: [checkOrderStatus, updateStatus, cancelUserOrder],
  },
];

const availableTools = {
  check_order_status: getOrderStatus,
  update_order_status: updateOrderStatus,
  cancel_order: cancelOrder,
};

const ai = new GoogleGenAI({ apiKey: API_KEY });

async function main(content) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: content,
    config: { tools },
  });

  if (response.functionCalls && response.functionCalls.length > 0) {
    const parts = response.candidates?.[0]?.content?.parts || [];

    const functionCallPart = parts.find((p) => p.functionCall);

    if (functionCallPart) {
      const { name, args } = functionCallPart.functionCall;

      const fn = availableTools[name];
      const result = await fn(args);

      console.log("Tool result:", result);
    }
  }
}

main("cancel kardo order ko");
