#import <AppKit/AppKit.h>
#import <ApplicationServices/ApplicationServices.h>
#import <unistd.h>

static void PostMediaKey(int keyCode, BOOL down) {
  NSInteger state = down ? 0x0A00 : 0x0B00;
  NSEvent *event = [NSEvent otherEventWithType:NSEventTypeSystemDefined
                                      location:NSZeroPoint
                                 modifierFlags:(NSEventModifierFlags)state
                                     timestamp:0
                                  windowNumber:0
                                       context:nil
                                       subtype:8
                                         data1:(keyCode << 16) | state
                                         data2:-1];
  if (event.CGEvent) CGEventPost(kCGHIDEventTap, event.CGEvent);
}

int main(int argc, const char *argv[]) {
  @autoreleasepool {
    if (argc != 2) return 2;
    NSString *command = [NSString stringWithUTF8String:argv[1]];
    if ([command isEqualToString:@"--check-access"]) {
      BOOL allowed = CGPreflightPostEventAccess();
      fprintf(stdout, allowed ? "allowed\n" : "denied\n");
      return allowed ? 0 : 3;
    }
    if (!CGPreflightPostEventAccess() && !CGRequestPostEventAccess()) {
      fprintf(stderr, "macOS denied media-key event access. Allow FIFINE D6 Studio in the macOS permission prompt, then try again.\n");
      return 3;
    }
    int keyCode = 0;
    if ([command isEqualToString:@"playPause"]) keyCode = 16;
    else if ([command isEqualToString:@"next"]) keyCode = 17;
    else if ([command isEqualToString:@"previous"]) keyCode = 18;
    else return 2;

    PostMediaKey(keyCode, YES);
    usleep(30000);
    PostMediaKey(keyCode, NO);
    return 0;
  }
}
