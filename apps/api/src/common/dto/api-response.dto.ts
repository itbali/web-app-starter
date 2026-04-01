import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T> {
  @ApiProperty({ description: 'Whether the request was successful', example: true })
  success!: boolean;

  @ApiProperty({ description: 'Response data' })
  data!: T;

  @ApiProperty({ description: 'ISO timestamp of the response', example: '2026-04-01T12:00:00.000Z' })
  timestamp!: string;
}

export class ApiErrorResponseDto {
  @ApiProperty({ description: 'Whether the request was successful', example: false })
  success!: boolean;

  @ApiProperty({ description: 'HTTP status code', example: 400 })
  statusCode!: number;

  @ApiProperty({
    description: 'Error message',
    example: 'Bad Request',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  message!: string | string[];

  @ApiProperty({ description: 'Request path', example: '/api/users/me' })
  path!: string;

  @ApiProperty({ description: 'ISO timestamp', example: '2026-04-01T12:00:00.000Z' })
  timestamp!: string;
}
