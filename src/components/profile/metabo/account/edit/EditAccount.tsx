/* eslint-disable react/no-unescaped-entities */
import SelectMetabo from '@/components/ui-component/SelectMetabo';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextAreaMetabo from '@/components/ui-component/TextAreaMetabo';

type optionItem = {
  name: string;
  value: string;
};

const EditAccount = () => {
  const ValueBoolean: optionItem[] = [
    {
      name: 'true',
      value: 'true'
    },
    {
      name: 'false',
      value: 'false'
    }
  ];
  const ValueTranslations: optionItem[] = [
    {
      name: 'none',
      value: 'none'
    },
    {
      name: 'Google Translate API',
      value: 'google'
    },
    {
      name: 'Google Translate widget',
      value: 'widget'
    }
  ];
  const ValueIdeaLifecycle: optionItem[] = [
    {
      name: 'none',
      value: 'none'
    },
    {
      name: 'admins_and_experts',
      value: 'admins_and_experts'
    },
    {
      name: 'everybody',
      value: 'everybody'
    }
  ];
  const ValueReactivation: optionItem[] = [
    {
      name: 'email',
      value: 'email'
    },
    {
      name: 'Email and password',
      value: 'emailAndPassword'
    },
    {
      name: 'email, new_email and password',
      value: 'email_new_email_and_password'
    }
  ];

  const valueInterfaceLanguages = [
    { name: 'ca-ES', value: 'ca-ES' },
    { name: 'de-DE', value: 'de-DE' },
    { name: 'en-US', value: 'en-US' },
    { name: 'es-ES', value: 'es-ES' },
    { name: 'fr-FR', value: 'fr-FR' },
    { name: 'it-IT', value: 'it-IT' },
    { name: 'pl-PL', value: 'pl-PL' },
    { name: 'pt-BR', value: 'pt-BR' },
    { name: 'pt-PT', value: 'pt-PT' }
  ];

  return (
    <div className="flex w-full justify-center">
      <div className='lg:ml-[200px] ml-0'>
        <h1 className="mb-8 flex justify-center">Comunidad de Innovación</h1>
        <div className="mb-4 mt-16 flex justify-center text-center">
          <h3>Features Activation</h3>
        </div>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className= "font-semibold text-sm">Multilanguage:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Multilanguage" value="true" />
                <p className="text-gray-500">Indicate if the platform's UI supports more than one language for the account</p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className= "font-semibold text-sm">Interface languages:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <FormGroup>
                  {valueInterfaceLanguages.map((Intlang, i) => (
                    <FormControlLabel key={i} control={<Checkbox />} label={Intlang.name} />
                  ))}
                </FormGroup>
                <p className="text-gray-500">Languages enabled for the UI.</p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className= "font-semibold text-sm">Default interface language:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={valueInterfaceLanguages} label="language" value="true" />
                <p className="text-gray-500">Default UI language for the platform.</p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className= "font-semibold text-sm">Multilanguage for content:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Multilanguage" value="true" />
                <p className="w-[290px] text-gray-500 lg:w-[505px]">
                  Indicate if more than one language is supported for content. If enabled, and more than one language is activated (this is
                  done on the console), user will be presented with a select box with all active languages on Ideas, Problems and will be
                  asked for a language in the profile and signup.
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className= "font-semibold text-sm">Time Zone:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Time Zone" value="true" />
                <p className="w-[290px] text-gray-500 lg:w-[505px]">Configure the time zone for the account.</p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Translations:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueTranslations} label="Translations" value="google" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  Include an external tool to translate contents in views. Currently only "Google Translate widget" works
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Geonames:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Translations" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  Allow the search and storage of locations not present in database by the use of Geonames service
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Abuse reports:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Translations" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  Enable Abuse Reports feature. Users can report contents or users to be deleted and administrators can decide about the
                  deletion or not of the reported resources in backoffice.
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Send to friend:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Translations" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  Enable in abstract concepts to show an action button to open a popup where the user can set a group of emails to send a
                  link to the idea
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Threshold Date for Lifecycle:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <TextAreaMetabo placeholder="date" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">Include only ideas created after this threshold date</p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Idea Lifecycle:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueIdeaLifecycle} label="Lifecycle" value="none" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  Enable in abstract concepts to show an action button to open a popup where the user can set a group of emails to send a
                  link to the idea
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Account style:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="style" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  Show the style and locales of other account. Use account name (mutua for example). Leave blank to use the account name
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>

        {/*Login And Registration */}

        <div className="mb-4 mt-9 flex justify-center text-center">
          <h3>Login And Registration</h3>
        </div>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm">Require login:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Require" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  If true, the only things a user can view are the authentication, forgot_password or registration (if allowed) forms. When
                  false the user can browse the site but not generate contents. When partial, the user can browse also the home page
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">A user logs into the system typing his email:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="with its email" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                  If true, the only things a user can view are the authentication, forgot_password or registration (if allowed) forms. When
                  false the user can browse the site but not generate contents. When partial, the user can browse also the home page
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Show user complete name instead of login:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Show complete" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                The identifier of the user across the front can be the login (login attribute) or the complete name (first_name and last_name attributes concatenation)
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Present fields on reactivation form:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueReactivation} label="reactivation" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                In addition to email, the password can be required and a new_email field may be offered to change the user attribute on reactivation form (for security reasons with new_email the password must be required)
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Authenticate with a clean layout:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Authenticate" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                Display authentication, registration, forgot_password forms and content pages without top menu, top main buttons to create ideas, problems or rooms and footer
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Force user to change change password:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="Force" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                This feature will force user to change his/her password if in his/her user account have the flag `required_password_changed` to `false`.
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Customized login provider class:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
            <div>
                <TextAreaMetabo placeholder="provider" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">This class should be defined in lib/auth_provider</p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Domain regexp of email on registration (blank to not validate):</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
            <div>
                <TextAreaMetabo placeholder="domain" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">The content of this field is treated as a regular expression. The user email must match this regular expression to be valid. When blank, no validation is performed</p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Minimum mandatory charsets must be present in password:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
            <div>
                <TextAreaMetabo />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">How many items defined in "List of charsets which presence will be mandatory in password" must be present. If blank, all charsets must be present at least once</p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Session cookies expires in N seconds:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
            <div>
                <TextAreaMetabo />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">Default is 2 weeks - 1209600 seconds.</p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Session expires after N seconds of inactivity:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
            <div>
                <TextAreaMetabo />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">Configures Devise User#timeout_in. Defaults to false. If made empty, defaults to 1 year.</p>
              </div>
            </Box>
          </Grid>
        </Grid>

         {/*Login And Registration */}

         <div className="mb-4 mt-9 flex justify-center text-center">
          <h3>Abstract Concept</h3>
        </div>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Path for help link below categories select editing concepts:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
            <div>
                <TextAreaMetabo />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">Path for help link below categories select editing concepts. Ex: `/page/categories` (blank to deactivate)'.</p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Intellectual rights available creating/editing concepts:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="creating/editing" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                Collect Intellectual rights creating/editing concepts
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2} className="my-5">
          <Grid item xs={12} md={3}>
            <Box>
              <h6 className="mr-2 flex font-semibold text-sm text-right">Allow contests:</h6>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box>
              <div>
                <SelectMetabo items={ValueBoolean} label="creating/editing" value="true" />
                <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">
                With this option in the menu the users will be able to see the contest
                </p>
              </div>
            </Box>
          </Grid>
        </Grid>


      </div>
      <div style={{ position: 'fixed', bottom: 0, width: '100%' }} className="flex bg-white p-4 justify-center z-10">
        <button
          className="focus:shadow-outline rounded bg-blue-500 px-6 py-3 font-bold text-white hover:bg-blue-700 focus:outline-none mr-[200px]"
          type="button"
        >
          Update
        </button>
      </div>
    </div>
  );
};

export default EditAccount;
