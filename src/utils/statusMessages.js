export function statusMessages(order) {
  const formatCurrency = (value) => {
    const numericValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numericValue)) {
      return 'R$ 0,00';
    }
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(numericValue);
  };

  switch (order.status) {
    case 'pendente':
      return `Olá, ${order.customerName}.\n\nRecebemos seu pedido e ele está em análise. Em breve você receberá a confirmação por aqui.\n\nObrigado por escolher a Narguile 24 Horas!`;

    case 'aceito': {
      const itemsList =
        order.OrderItem?.map(
          (item) =>
            `${item.quantity}x ${item.product.name} - ${formatCurrency(item.priceAtPurchase * item.quantity)}`
        ).join('\n') || 'Itens não disponíveis.';

      const messageParts = [
        '*Seu Pedido foi Confirmado!*',
        `\nOlá, ${order.customerName}.`,
        '\n*Resumo do Pedido:*',
        '-----------------------------------',
        `_Itens:_\n${itemsList}`,
        `\n_Total:_ *${formatCurrency(order.totalPrice)}*`,
        '-----------------------------------',
        '\n*Endereço de Entrega:*',
        order.deliveryAddress,
        '\nSeu pedido já está em preparo!',
      ];

      return messageParts.join('\n');
    }
    case 'em_preparo':
      return `Olá, ${order.customerName}. Seu pedido está em preparo e logo estará a caminho!`;
    case 'enviado':
      return `Olá, ${order.customerName}. Boas notícias! Seu pedido já saiu para entrega.`;
    case 'entregue':
      return `Olá, ${order.customerName}. Seu pedido foi entregue com sucesso! Agradecemos por escolher nossos serviços.`;
    case 'cancelado':
      return `Olá, ${order.customerName}. Lamentamos informar que seu pedido foi cancelado. Se tiver alguma dúvida, entre em contato conosco.`;
    default:
      return `Olá, ${order.customerName}. O status do seu pedido foi atualizado para: ${order.status}.`;
  }
}
