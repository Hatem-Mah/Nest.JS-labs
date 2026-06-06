import { SetMetadata } from '@nestjs/common';

export const SkipResponseFormat = () => SetMetadata('SKIP_RESPONSE_FORMAT', true);