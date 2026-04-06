export class OrderCreatedEventDto {
  orderId: string;
  customerId: string;
  source: string;
  destination: string;
}

export class DriverAssignedEventDto {
  orderId: string;
  driverId: string;
  driverEmail: string;
}