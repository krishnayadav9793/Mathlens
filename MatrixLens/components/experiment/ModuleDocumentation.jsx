import React from 'react';
import SharedModuleDocumentation from '../../../shared/ui/ModuleDocumentation';
import { MODULE_DOCUMENTATION } from '../../documentation';

export default function ModuleDocumentation(props) {
  return <SharedModuleDocumentation docsMap={MODULE_DOCUMENTATION} {...props} />;
}
