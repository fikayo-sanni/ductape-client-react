import { useMutation, MutationOptions, MutationResult } from './useMutation';
import type {
  IPushOptions,
  IEmailOptions,
  ISmsOptions,
  ICallbackOptions,
  INotificationResult,
  IPushNotificationInput,
  IEmailNotificationInput,
  ISmsNotificationInput,
  ICallbackNotificationInput,
} from '@ductape/client';

/**
 * Push notification input
 */
export interface PushNotificationInput extends Omit<IPushOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * Email notification input
 */
export interface EmailNotificationInput extends Omit<IEmailOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * SMS notification input
 */
export interface SmsNotificationInput extends Omit<ISmsOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * Callback notification input
 */
export interface CallbackNotificationInput extends Omit<ICallbackOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * Multi-channel notification input
 */
export interface MultiChannelNotificationInput {
  /** Product tag (required for multi-channel) */
  product: string;
  /** Environment (required for multi-channel) */
  env: string;
  /** Notification tag */
  notification: string;
  /** Channels to send to */
  channels: {
    push?: IPushNotificationInput;
    email?: IEmailNotificationInput;
    sms?: ISmsNotificationInput;
    callback?: ICallbackNotificationInput;
  };
  /** Session ID for tracking */
  session?: string;
  /** Whether to use cache */
  cache?: boolean;
}

/**
 * Hook for sending push notifications
 *
 * @example
 * ```tsx
 * function OrderConfirmation() {
 *   const { mutate, isLoading, error } = usePushNotification({
 *     onSuccess: () => console.log('Push notification sent!')
 *   });
 *
 *   const sendOrderNotification = async (order) => {
 *     mutate({
 *       notification: 'order-confirmation',
 *       input: {
 *         device_tokens: [user.deviceToken],
 *         title: { text: 'Order Confirmed!' },
 *         body: { text: `Your order #${order.id} has been confirmed` },
 *         data: { orderId: order.id }
 *       }
 *     });
 *   };
 *
 *   return <button onClick={() => sendOrderNotification(order)}>Send Notification</button>;
 * }
 * ```
 */
export function usePushNotification(
  options: MutationOptions<INotificationResult, PushNotificationInput> = {}
): MutationResult<INotificationResult, PushNotificationInput> {
  return useMutation(
    async (client, input) => {
      return client.notifications.push(input as IPushOptions);
    },
    options
  );
}

/**
 * Hook for sending email notifications
 *
 * @example
 * ```tsx
 * function WelcomeEmail() {
 *   const { mutate, isLoading } = useEmailNotification({
 *     onSuccess: () => console.log('Email sent!')
 *   });
 *
 *   const sendWelcome = (user) => {
 *     mutate({
 *       notification: 'welcome-email',
 *       input: {
 *         recipients: [user.email],
 *         subject: { text: 'Welcome to our platform!' },
 *         template: {
 *           name: user.name,
 *           features: ['Feature 1', 'Feature 2']
 *         }
 *       }
 *     });
 *   };
 *
 *   return <button onClick={() => sendWelcome(user)}>Send Welcome Email</button>;
 * }
 * ```
 */
export function useEmailNotification(
  options: MutationOptions<INotificationResult, EmailNotificationInput> = {}
): MutationResult<INotificationResult, EmailNotificationInput> {
  return useMutation(
    async (client, input) => {
      return client.notifications.email(input as IEmailOptions);
    },
    options
  );
}

/**
 * Hook for sending SMS notifications
 *
 * @example
 * ```tsx
 * function TwoFactorAuth() {
 *   const { mutate, isLoading } = useSmsNotification({
 *     onSuccess: () => console.log('SMS sent!')
 *   });
 *
 *   const sendVerificationCode = (phone, code) => {
 *     mutate({
 *       notification: '2fa-code',
 *       input: {
 *         recipients: [phone],
 *         body: { code }
 *       }
 *     });
 *   };
 *
 *   return <button onClick={() => sendVerificationCode('+1234567890', '123456')}>Send Code</button>;
 * }
 * ```
 */
export function useSmsNotification(
  options: MutationOptions<INotificationResult, SmsNotificationInput> = {}
): MutationResult<INotificationResult, SmsNotificationInput> {
  return useMutation(
    async (client, input) => {
      return client.notifications.sms(input as ISmsOptions);
    },
    options
  );
}

/**
 * Hook for sending callback/webhook notifications
 *
 * @example
 * ```tsx
 * function SystemAlert() {
 *   const { mutate, isLoading } = useCallbackNotification({
 *     onSuccess: () => console.log('Webhook triggered!')
 *   });
 *
 *   const notifySystem = (alertData) => {
 *     mutate({
 *       notification: 'system-alert',
 *       input: {
 *         url: 'https://example.com/webhooks/alerts',
 *         method: 'POST',
 *         headers: { 'Authorization': 'Bearer token' },
 *         body: alertData
 *       }
 *     });
 *   };
 *
 *   return <button onClick={() => notifySystem({ type: 'error', message: 'System down' })}>Alert</button>;
 * }
 * ```
 */
export function useCallbackNotification(
  options: MutationOptions<INotificationResult, CallbackNotificationInput> = {}
): MutationResult<INotificationResult, CallbackNotificationInput> {
  return useMutation(
    async (client, input) => {
      return client.notifications.callback(input as ICallbackOptions);
    },
    options
  );
}

/**
 * Hook for sending multi-channel notifications
 *
 * @example
 * ```tsx
 * function OrderUpdate() {
 *   const { mutate, isLoading, data } = useMultiChannelNotification({
 *     onSuccess: (results) => {
 *       console.log('Push:', results.push?.success);
 *       console.log('Email:', results.email?.success);
 *       console.log('SMS:', results.sms?.success);
 *     }
 *   });
 *
 *   const notifyOrderShipped = (order, user) => {
 *     mutate({
 *       channels: {
 *         push: {
 *           notification: 'order-shipped',
 *           input: {
 *             device_tokens: [user.deviceToken],
 *             title: { text: 'Order Shipped!' },
 *             body: { text: `Order #${order.id} is on the way` }
 *           }
 *         },
 *         email: {
 *           notification: 'order-shipped-email',
 *           input: {
 *             recipients: [user.email],
 *             subject: { text: 'Your order has shipped' },
 *             template: { orderId: order.id, trackingNumber: order.tracking }
 *           }
 *         },
 *         sms: {
 *           notification: 'order-shipped-sms',
 *           input: {
 *             recipients: [user.phone],
 *             body: { orderId: order.id, tracking: order.tracking }
 *           }
 *         }
 *       }
 *     });
 *   };
 *
 *   return <button onClick={() => notifyOrderShipped(order, user)}>Notify Customer</button>;
 * }
 * ```
 */
export function useMultiChannelNotification(
  options: MutationOptions<Record<string, INotificationResult>, MultiChannelNotificationInput> = {}
): MutationResult<Record<string, INotificationResult>, MultiChannelNotificationInput> {
  return useMutation(
    async (client, input) => {
      return client.notifications.multiChannel(input);
    },
    options
  );
}
